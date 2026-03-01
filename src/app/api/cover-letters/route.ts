import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { callClaude } from "@/lib/ai/claude";
import { COVER_LETTER_PROMPT } from "@/lib/ai/prompts";
import type { StructuredResume } from "@/types/resume";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { tier: true },
    });

    if (!user || user.tier === "FREE") {
      return NextResponse.json(
        { error: "Cover letter generation requires Smart Tailoring or higher" },
        { status: 403 }
      );
    }

    const { resumeId, jobDescription, tone, companyName, roleName } =
      await req.json();

    if (!jobDescription || jobDescription.length < 50) {
      return NextResponse.json(
        { error: "Job description must be at least 50 characters" },
        { status: 400 }
      );
    }

    // Get resume
    let resumeContent: StructuredResume | null = null;

    if (resumeId) {
      const resume = await prisma.resume.findFirst({
        where: { id: resumeId, userId: session.user.id },
        select: { parsedData: true },
      });
      resumeContent = resume?.parsedData as unknown as StructuredResume;
    } else {
      // Use latest resume
      const latest = await prisma.resume.findFirst({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
        select: { parsedData: true },
      });
      resumeContent = latest?.parsedData as unknown as StructuredResume;
    }

    if (!resumeContent) {
      return NextResponse.json(
        { error: "No resume found. Upload a resume first." },
        { status: 404 }
      );
    }

    // Build prompt
    const toneInstruction = tone === "formal"
      ? "Use a formal, professional tone."
      : tone === "casual"
      ? "Use a warm, conversational yet professional tone."
      : "Use a confident, enthusiastic professional tone.";

    const prompt = COVER_LETTER_PROMPT
      .replace("{{RESUME_JSON}}", JSON.stringify(resumeContent, null, 2))
      .replace("{{JOB_DESCRIPTION}}", jobDescription)
      .replace("{{TONE}}", toneInstruction)
      .replace("{{COMPANY}}", companyName || "the company")
      .replace("{{ROLE}}", roleName || "this position");

    // Generate cover letter
    const coverLetterText = await callClaude(
      "You are an expert career coach who writes compelling, tailored cover letters.",
      prompt,
      { maxTokens: 2000, temperature: 0.7 }
    );

    if (!coverLetterText) {
      return NextResponse.json(
        { error: "Failed to generate cover letter" },
        { status: 500 }
      );
    }

    // Save cover letter
    const coverLetter = await prisma.coverLetter.create({
      data: {
        userId: session.user.id,
        resumeId: resumeId || undefined,
        jobDescription: jobDescription.substring(0, 10000),
        content: coverLetterText,
        company: companyName || null,
        role: roleName || null,
        tone: tone || "professional",
      },
    });

    // Track analytics
    prisma.analyticsEvent
      .create({
        data: {
          userId: session.user.id,
          event: "COVER_LETTER_GENERATED",
          data: { company: companyName, role: roleName },
        },
      })
      .catch(console.error);

    return NextResponse.json({
      id: coverLetter.id,
      content: coverLetterText,
      company: companyName,
      role: roleName,
    });
  } catch (error) {
    console.error("Cover letter generation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const coverLetters = await prisma.coverLetter.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        company: true,
        role: true,
        tone: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ coverLetters });
  } catch (error) {
    console.error("Fetch cover letters error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
