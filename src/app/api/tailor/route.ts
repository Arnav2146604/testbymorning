import { NextRequest, NextResponse } from "next/server";
import { auth, isAdmin } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { parseResume } from "@/lib/resume-parser";
import { tailorResume } from "@/lib/tailoring";
import { uploadFile, generateResumeKey } from "@/lib/storage/s3";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userIsAdmin = isAdmin(user.email!);

    // Tier check — admin always bypasses
    if (user.tier === "FREE" && !userIsAdmin) {
      return NextResponse.json(
        { error: "Upgrade to Smart Tailoring to use this feature" },
        { status: 403 }
      );
    }

    // Usage limits for SMART tier (not for admin or INTELLIGENCE)
    if (user.tier === "SMART" && !userIsAdmin) {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      const tailorCount = await prisma.tailoredResume.count({
        where: { userId: user.id, createdAt: { gte: startOfMonth } },
      });
      if (tailorCount >= 20) {
        return NextResponse.json(
          { error: "Monthly tailoring limit reached (20/month). Upgrade to Intelligence for unlimited." },
          { status: 429 }
        );
      }
    }

    const formData = await req.formData();
    const file = formData.get("resume") as File;
    const jobDescription = formData.get("jobDescription") as string;

    if (!file) {
      return NextResponse.json({ error: "No resume file provided" }, { status: 400 });
    }
    if (!jobDescription || jobDescription.trim().length < 50) {
      return NextResponse.json(
        { error: "Job description is required (min 50 characters)" },
        { status: 400 }
      );
    }

    // Parse resume (pass MIME type, not filename)
    const buffer = Buffer.from(await file.arrayBuffer());
    const parsed = await parseResume(buffer, file.type);

    // Upload original (local fallback if S3 not configured)
    let fileUrl = "";
    try {
      const key = generateResumeKey(user.id, file.name);
      fileUrl = await uploadFile(buffer, key, file.type);
    } catch (err) {
      console.warn("Storage upload failed:", err);
    }

    // Save resume
    const resume = await prisma.resume.create({
      data: {
        userId: user.id,
        fileName: file.name,
        fileUrl,
        fileSize: file.size,
        rawText: parsed.rawText,
        parsedData: parsed.parsedData as any,
      },
    });

    // Run tailoring engine (uses Claude AI)
    const result = await tailorResume(parsed.rawText, parsed.parsedData, jobDescription);

    // Upload tailored version
    let tailoredFileUrl = "";
    try {
      tailoredFileUrl = await uploadFile(
        Buffer.from(JSON.stringify(result.tailoredContent)),
        `tailored_${user.id}_${Date.now()}.json`,
        "application/json"
      );
    } catch (err) {
      console.warn("Tailored file upload failed:", err);
    }

    // Save tailored resume
    const tailored = await prisma.tailoredResume.create({
      data: {
        userId: user.id,
        resumeId: resume.id,
        jobDescription: jobDescription,
        tailoredContent: result.tailoredContent as any,
        tailoredFileUrl,
        atsScoreBefore: result.originalScore,
        atsScoreAfter: result.tailoredScore,
        keywordsAdded: result.keywordsAdded,
        bulletsRewritten: result.bulletsRewritten,
        iterationCount: result.iterationCount,
      },
    });

    // Track analytics (non-blocking)
    prisma.analyticsEvent.create({
      data: {
        userId: user.id,
        event: "RESUME_TAILORED",
        data: {
          originalScore: result.originalScore,
          tailoredScore: result.tailoredScore,
          improvement: result.tailoredScore - result.originalScore,
        },
      },
    }).catch(console.error);

    return NextResponse.json({
      id: tailored.id,
      originalScore: result.originalScore,
      tailoredScore: result.tailoredScore,
      keywordsAdded: result.keywordsAdded,
      bulletsRewritten: result.bulletsRewritten,
      iterationCount: result.iterationCount,
      downloadUrl: `/api/tailor/${tailored.id}/download`,
      jdAnalysis: result.jdAnalysis
        ? {
            title: result.jdAnalysis.title,
            company: result.jdAnalysis.company,
            seniorityLevel: result.jdAnalysis.seniorityLevel,
            requiredSkills: result.jdAnalysis.requiredSkills
              .filter((s) => s.category === "MUST_HAVE")
              .map((s) => s.skill),
            preferredSkills: result.jdAnalysis.requiredSkills
              .filter((s) => s.category === "NICE_TO_HAVE")
              .map((s) => s.skill),
          }
        : null,
    });
  } catch (error) {
    console.error("Tailor error:", error);
    return NextResponse.json({ error: "Tailoring failed: " + (error as Error).message }, { status: 500 });
  }
}
