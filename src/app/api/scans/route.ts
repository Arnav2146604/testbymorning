import { NextRequest, NextResponse } from "next/server";
import { auth, isAdmin } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { parseResume } from "@/lib/resume-parser";
import { runATSScan } from "@/lib/ats-engine";
import { uploadFile, generateResumeKey } from "@/lib/storage/s3";
import { sendScanCompleteEmail } from "@/lib/email/resend";
import { callClaudeJSON } from "@/lib/ai/claude";

import type { ATSScanResult } from "@/types/ats";

// Claude AI-powered deep analysis for premium/admin users
async function runAIDeepAnalysis(
  rawText: string,
  jobDescription: string | undefined | null,
  atsResult: ATSScanResult
): Promise<{
  trueScore: number;
  aiInsights: string[];
  criticalFixes: Array<{ issue: string; fix: string; impact: string; priority: "high" | "medium" | "low"; category: string }>;
  keyStrengths: string[];
  matchAnalysis: string | null;
  jobMatchScore: number | null;
  missingJobKeywords: string[];
  tailoringTips: string[];
  enhancementPotential: number;
  careerLevel: string;
  industryAlignment: string[];
  atsRiskFactors: string[];
  quickWins: Array<{ action: string; timeEstimate: string; impact: string }>;
  sectionFeedback: Record<string, { score: number; feedback: string }>;
  writingQualityScore: number;
}> {
  const { breakdown, gaps, strengths, keywordMatch, sectionFeedback, atsCompatibility } = atsResult;

  const atsContext = `
ATS ENGINE SCORES:
- Format: ${breakdown.format}/100
- Keywords: ${breakdown.keywords}/100
- Impact: ${breakdown.impact}/100
- Sections: ${breakdown.sections}/100
- Readability: ${breakdown.readability}/100
- Overall algorithmic score: ${atsResult.overallScore}/100

ATS COMPATIBILITY ISSUES: ${atsCompatibility.issues.length > 0 ? atsCompatibility.issues.join("; ") : "None detected"}

SECTION ANALYSIS:
${Object.entries(sectionFeedback).map(([s, v]) => `- ${s}: ${v.score}/100 — ${v.feedback}`).join("\n")}

CRITICAL GAPS DETECTED: ${gaps.critical.map((g) => g.description).slice(0, 8).join("; ") || "None"}
IMPORTANT GAPS: ${gaps.important.map((g) => g.description).slice(0, 6).join("; ") || "None"}

${keywordMatch ? `KEYWORD MATCH (vs JD):
- Matched: ${keywordMatch.matched.slice(0, 15).join(", ") || "None"}
- Missing: ${keywordMatch.missing.slice(0, 15).join(", ") || "None"}
- Partial: ${keywordMatch.partial.slice(0, 10).join(", ") || "None"}` : "No job description provided."}

ALGORITHMIC STRENGTHS: ${strengths.join("; ") || "None"}`;

  const systemPrompt = `You are an elite resume expert and ATS specialist with 15+ years of experience hiring at Google, McKinsey, and Goldman Sachs. You give brutally honest, deeply specific, and immediately actionable feedback.

You will receive a resume, optional job description, and a detailed algorithmic ATS analysis. Your job is to synthesize all of this into a comprehensive expert assessment.

Return ONLY a valid JSON object matching this exact schema:
{
  "trueScore": <integer 0-100, your honest expert score weighing both ATS and human readability>,
  "writingQualityScore": <integer 0-100, grammar, clarity, tone, consistency, professional language>,
  "careerLevel": <"entry-level" | "mid-level" | "senior" | "executive" — inferred from experience depth and titles>,
  "industryAlignment": ["Industry 1", "Industry 2", "Industry 3"],
  "aiInsights": [
    "Specific insight 1 about this resume's biggest strength or weakness",
    "Specific insight 2",
    "Specific insight 3",
    "Specific insight 4",
    "Specific insight 5",
    "Specific insight 6",
    "Specific insight 7",
    "Specific insight 8"
  ],
  "criticalFixes": [
    {
      "issue": "Precise description of the problem",
      "fix": "Exact, concrete fix to apply (include example text where possible)",
      "impact": "+X points",
      "priority": "high" | "medium" | "low",
      "category": "keywords" | "impact" | "format" | "sections" | "readability" | "content"
    }
  ],
  "quickWins": [
    { "action": "One specific thing to do right now", "timeEstimate": "2 min", "impact": "What it improves" },
    { "action": "...", "timeEstimate": "5 min", "impact": "..." },
    { "action": "...", "timeEstimate": "10 min", "impact": "..." }
  ],
  "keyStrengths": ["Strength 1", "Strength 2", "Strength 3", "Strength 4"],
  "atsRiskFactors": ["Risk 1", "Risk 2"],
  "sectionFeedback": {
    "summary": { "score": <0-100>, "feedback": "Specific feedback on this section" },
    "experience": { "score": <0-100>, "feedback": "..." },
    "skills": { "score": <0-100>, "feedback": "..." },
    "education": { "score": <0-100>, "feedback": "..." }
  },
  "matchAnalysis": <null if no JD, else 2-3 sentences on candidate fit for the specific role>,
  "jobMatchScore": <null if no JD, else integer 0-100 representing alignment with the JD>,
  "missingJobKeywords": <[] if no JD, else top missing keywords from the JD not in the resume>,
  "tailoringTips": <[] if no JD, else 3-4 specific tips to tailor this resume for the job>,
  "enhancementPotential": <integer 0-100, realistic max score achievable after all fixes>
}

Rules:
- trueScore must be honest — do not inflate. If the resume is weak, say so.
- criticalFixes: minimum 5 if score < 85, each fix must be SPECIFIC to THIS resume (no generic advice).
- quickWins: exactly 3 items, ordered by effort (easiest first).
- sectionFeedback: always include summary, experience, skills, education even if section is absent.
- atsRiskFactors: list structural or formatting issues that would cause ATS parsing failures.
- If no job description: jobMatchScore=null, missingJobKeywords=[], tailoringTips=[], matchAnalysis=null.`;

  const userMessage = `RESUME TEXT:
${rawText}

${jobDescription ? `JOB DESCRIPTION:\n${jobDescription}\n` : ""}
${atsContext}

Provide your comprehensive expert analysis.`;

  return callClaudeJSON(systemPrompt, userMessage, { maxTokens: 4096, temperature: 0.15 });
}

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
    const isPremium = user.tier === "SMART" || user.tier === "INTELLIGENCE" || userIsAdmin;

    // Rate limit: free users get 3 scans/day
    if (user.tier === "FREE" && !userIsAdmin) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const scanCount = await prisma.atsScan.count({
        where: { userId: user.id, createdAt: { gte: today } },
      });
      if (scanCount >= 3) {
        return NextResponse.json(
          { error: "Daily scan limit reached. Upgrade for unlimited scans." },
          { status: 429 }
        );
      }
    }

    const formData = await req.formData();
    const file = formData.get("resume") as File;
    const jobDescription = formData.get("jobDescription") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No resume file provided" }, { status: 400 });
    }

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
    }

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "Only PDF and DOCX files are accepted" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload to storage (local fallback if S3 not configured)
    let fileUrl = "";
    try {
      const key = generateResumeKey(user.id, file.name);
      fileUrl = await uploadFile(buffer, key, file.type);
    } catch {
      fileUrl = "";
    }

    // Parse resume
    const parsed = await parseResume(buffer, file.type);

    // Save resume record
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

    // Run rule-based ATS analysis
    const analysis = runATSScan(
      parsed.rawText,
      parsed.parsedData,
      jobDescription || undefined
    );

    // Run Claude AI deep analysis for premium/admin users
    let aiAnalysis = null;
    if (isPremium) {
      try {
        aiAnalysis = await runAIDeepAnalysis(
          parsed.rawText,
          jobDescription,
          analysis
        );
      } catch (err) {
        console.error("AI analysis failed (non-fatal):", err);
      }
    }

    // Use AI true score for premium, algorithmic for free
    const finalScore = isPremium && aiAnalysis ? aiAnalysis.trueScore : analysis.overallScore;

    // Save scan result
    const scan = await prisma.atsScan.create({
      data: {
        userId: user.id,
        resumeId: resume.id,
        jobDescriptionText: jobDescription || null,
        overallScore: finalScore,
        formatScore: analysis.breakdown.format,
        keywordScore: analysis.breakdown.keywords,
        impactScore: analysis.breakdown.impact,
        sectionScore: analysis.breakdown.sections,
        readabilityScore: analysis.breakdown.readability,
        gaps: analysis.gaps as any,
        strengths: analysis.strengths,
        sectionAnalysis: analysis.sectionFeedback as any,
        isATSFriendly: finalScore >= 75,
        parsingIssues: analysis.atsCompatibility as any,
      },
    });

    // Send email notification (non-blocking)
    sendScanCompleteEmail(user.email!, user.name || "there", finalScore, file.name).catch(console.error);

    // Track analytics
    prisma.analyticsEvent.create({
      data: {
        userId: user.id,
        event: "SCAN_COMPLETED",
        data: { score: finalScore, hasJD: !!jobDescription, isPremium },
      },
    }).catch(console.error);

    const response: Record<string, any> = {
      id: scan.id,
      resumeId: resume.id,
      overallScore: finalScore,
      grade: analysis.grade,
      isATSFriendly: finalScore >= 75,
      formatScore: analysis.breakdown.format,
      keywordScore: analysis.breakdown.keywords,
      impactScore: analysis.breakdown.impact,
      sectionScore: analysis.breakdown.sections,
      readabilityScore: analysis.breakdown.readability,
      gaps: analysis.gaps,
      strengths: analysis.strengths,
      isPremium,
    };

    // Include AI analysis for premium users
    if (isPremium && aiAnalysis) {
      response.aiAnalysis = {
        trueScore: aiAnalysis.trueScore,
        writingQualityScore: aiAnalysis.writingQualityScore,
        careerLevel: aiAnalysis.careerLevel,
        industryAlignment: aiAnalysis.industryAlignment,
        insights: aiAnalysis.aiInsights,
        criticalFixes: aiAnalysis.criticalFixes,
        quickWins: aiAnalysis.quickWins,
        keyStrengths: aiAnalysis.keyStrengths,
        atsRiskFactors: aiAnalysis.atsRiskFactors,
        aiSectionFeedback: aiAnalysis.sectionFeedback,
        matchAnalysis: aiAnalysis.matchAnalysis,
        jobMatchScore: aiAnalysis.jobMatchScore,
        missingJobKeywords: aiAnalysis.missingJobKeywords,
        tailoringTips: aiAnalysis.tailoringTips,
        enhancementPotential: aiAnalysis.enhancementPotential,
      };
    } else {
      // Free users see blurred premium teaser
      response.premiumTeaser = {
        message: "Upgrade to see AI-powered true score, critical fixes, and enhancement tools",
        blurredScore: Math.round(analysis.overallScore * 0.9 + Math.random() * 10),
      };
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error("Scan error:", error);
    return NextResponse.json({ error: "Internal server error: " + (error as Error).message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const scans = await prisma.atsScan.findMany({
      where: { userId: user.id },
      include: { resume: { select: { fileName: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({
      scans: scans.map((s) => ({
        id: s.id,
        fileName: s.resume.fileName,
        overallScore: s.overallScore,
        isATSFriendly: s.isATSFriendly,
        createdAt: s.createdAt,
      })),
    });
  } catch (error) {
    console.error("Fetch scans error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
