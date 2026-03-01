import { NextRequest, NextResponse } from "next/server";
import { verifyExtensionToken } from "@/lib/auth/extension";
import { prisma } from "@/lib/db";
import { calculateMatchScore } from "@/lib/matching";
import type { StructuredResume } from "@/types/resume";

export async function POST(req: NextRequest) {
  try {
    const user = await verifyExtensionToken(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { jobDescription } = await req.json();
    if (!jobDescription || jobDescription.length < 50) {
      return NextResponse.json(
        { error: "Job description too short" },
        { status: 400 }
      );
    }

    // Get user's latest resume
    const latestResume = await prisma.resume.findFirst({
      where: { userId: user.userId },
      orderBy: { createdAt: "desc" },
      select: { parsedContent: true },
    });

    if (!latestResume?.parsedContent) {
      return NextResponse.json(
        { error: "No resume found. Upload a resume first." },
        { status: 404 }
      );
    }

    const structured = latestResume.parsedContent as unknown as StructuredResume;
    const result = calculateMatchScore(structured, jobDescription);

    return NextResponse.json({
      matchScore: result.matchScore,
      breakdown: result.breakdown,
      matchedSkills: result.matchedSkills,
      missingSkills: result.missingSkills.slice(0, 10),
      suggestions: result.suggestions,
    });
  } catch (error) {
    console.error("Match score error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
