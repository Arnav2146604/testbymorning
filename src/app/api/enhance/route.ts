import { NextRequest, NextResponse } from "next/server";
import { auth, isAdmin } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { callClaude } from "@/lib/ai/claude";

const ENHANCE_SYSTEM_PROMPT = `You are an elite resume writer and ATS optimization expert. Your job is to rewrite and enhance a resume to achieve a score of 85-95/100 on ATS systems.

RULES:
1. NEVER fabricate experience, companies, education, or skills the candidate doesn't have
2. DO reframe and strengthen existing bullet points with better action verbs and metrics
3. DO optimize the professional summary to directly target the role
4. DO reorder skills to lead with the most relevant ones for the job
5. DO ensure every bullet point starts with a strong action verb
6. DO add quantified metrics where the context allows (if original has numbers, enhance them)
7. DO incorporate job description keywords naturally into existing content
8. Keep the same overall structure and sections

Return the enhanced resume as plain text in a clean, ATS-friendly format:
- Use simple section headers (EXPERIENCE, EDUCATION, SKILLS, etc.)
- Use bullet points with "•"
- No tables, columns, or special characters
- Clear, readable formatting

Start directly with the candidate's name. Do not add any preamble or explanation.`;

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, tier: true, email: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userIsAdmin = isAdmin(user.email!);
    const isPremium = user.tier === "SMART" || user.tier === "INTELLIGENCE" || userIsAdmin;

    if (!isPremium) {
      return NextResponse.json(
        { error: "Resume enhancement is a premium feature. Upgrade to access it." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { resumeId, jobDescription, targetScore = 85 } = body;

    if (!resumeId) {
      return NextResponse.json({ error: "resumeId is required" }, { status: 400 });
    }

    // Fetch resume
    const resume = await prisma.resume.findFirst({
      where: { id: resumeId, userId: user.id },
      select: { id: true, fileName: true, rawText: true },
    });

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    const userMessage = `Please enhance this resume to achieve a score of ${targetScore}+/100 on ATS systems.

${jobDescription ? `TARGET JOB DESCRIPTION:\n${jobDescription}\n\n` : "Optimize for general ATS compatibility.\n\n"}ORIGINAL RESUME:
${resume.rawText}

Enhance it now. Return ONLY the enhanced resume text, starting with the candidate's name.`;

    const enhancedText = await callClaude(ENHANCE_SYSTEM_PROMPT, userMessage, {
      maxTokens: 4000,
      temperature: 0.2,
    });

    // Track analytics (non-blocking)
    prisma.analyticsEvent.create({
      data: {
        userId: user.id,
        event: "RESUME_ENHANCED",
        data: { resumeId, targetScore, hasJD: !!jobDescription },
      },
    }).catch(console.error);

    return NextResponse.json({
      enhancedText,
      fileName: resume.fileName.replace(/\.[^.]+$/, "") + "_enhanced.txt",
    });
  } catch (error) {
    console.error("Enhancement error:", error);
    return NextResponse.json(
      { error: "Enhancement failed: " + (error as Error).message },
      { status: 500 }
    );
  }
}
