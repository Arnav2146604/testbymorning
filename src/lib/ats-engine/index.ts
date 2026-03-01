import type { ParsedResume } from "@/types/resume";
import type { ATSScanResult, Gap } from "@/types/ats";
import { analyzeFormat } from "./format-analyzer";
import { analyzeKeywords } from "./keyword-analyzer";
import { analyzeImpact } from "./impact-analyzer";
import { analyzeSections } from "./section-analyzer";
import { analyzeReadability } from "./readability-analyzer";
import { getScoreGrade } from "@/lib/utils";
import type { AnalysisInput } from "./types";

const WEIGHTS = {
  format: 0.2,
  keywords: 0.25,
  impact: 0.25,
  sections: 0.15,
  readability: 0.15,
};

export function runATSScan(
  rawText: string,
  parsedData: ParsedResume,
  jobDescription?: string
): ATSScanResult {
  const input: AnalysisInput = { rawText, parsedData, jobDescription };

  // Run all analyzers
  const formatResult = analyzeFormat(input);
  const keywordResult = analyzeKeywords(input);
  const impactResult = analyzeImpact(input);
  const sectionResult = analyzeSections(input);
  const readabilityResult = analyzeReadability(input);

  // Calculate weighted overall score
  const overallScore = Math.round(
    formatResult.score * WEIGHTS.format +
    keywordResult.score * WEIGHTS.keywords +
    impactResult.score * WEIGHTS.impact +
    sectionResult.score * WEIGHTS.sections +
    readabilityResult.score * WEIGHTS.readability
  );

  const grade = getScoreGrade(overallScore) as ATSScanResult["grade"];

  // Compile gaps
  const gaps: Gap[] = [];

  // Format gaps
  for (const issue of formatResult.issues) {
    gaps.push({
      type: "format",
      severity: formatResult.score < 50 ? "critical" : "important",
      description: issue,
      suggestion: issue,
      section: "format",
      scoreImpact: Math.round((100 - formatResult.score) * WEIGHTS.format * 0.3),
    });
  }

  // Keyword gaps
  if (keywordResult.missing.length > 0) {
    for (const kw of keywordResult.missing.slice(0, 10)) {
      gaps.push({
        type: "keyword",
        severity: "critical",
        description: `Missing keyword: "${kw}"`,
        suggestion: `Incorporate "${kw}" naturally into your experience or skills section.`,
        section: "keywords",
        scoreImpact: Math.round(5),
      });
    }
  }

  // Impact gaps
  if (impactResult.weakPhrases.length > 0) {
    for (const phrase of impactResult.weakPhrases) {
      gaps.push({
        type: "impact",
        severity: "important",
        description: `Weak phrase detected: "${phrase}"`,
        suggestion: `Replace "${phrase}" with a strong action verb and quantified result.`,
        section: "experience",
        scoreImpact: 3,
      });
    }
  }

  if (!impactResult.hasQuantifiedMetrics) {
    gaps.push({
      type: "impact",
      severity: "critical",
      description: "No quantified metrics found in experience bullets.",
      suggestion: "Add numbers, percentages, or dollar amounts to demonstrate impact (e.g., 'Increased sales by 35%').",
      section: "experience",
      scoreImpact: 10,
    });
  }

  // Section gaps
  for (const missing of sectionResult.missing) {
    gaps.push({
      type: "section",
      severity: "critical",
      description: `Missing required section: ${missing}`,
      suggestion: `Add a ${missing} section to your resume.`,
      section: missing,
      scoreImpact: 8,
    });
  }

  // Readability gaps
  for (const issue of readabilityResult.issues) {
    gaps.push({
      type: "readability",
      severity: "minor",
      description: issue,
      suggestion: issue,
      section: "readability",
      scoreImpact: 3,
    });
  }

  // Categorize gaps by severity
  const categorizedGaps = {
    critical: gaps.filter((g) => g.severity === "critical"),
    important: gaps.filter((g) => g.severity === "important"),
    minor: gaps.filter((g) => g.severity === "minor"),
  };

  // Compile strengths
  const strengths: string[] = [];
  if (formatResult.score >= 70) strengths.push("Well-formatted resume with good ATS compatibility.");
  if (formatResult.hasContactInfo) strengths.push("Complete contact information present.");
  if (impactResult.strongBullets > impactResult.totalBullets * 0.5) strengths.push("Strong use of action verbs and quantified results.");
  if (impactResult.hasQuantifiedMetrics) strengths.push("Contains quantified metrics and achievements.");
  if (keywordResult.powerKeywords.length >= 5) strengths.push("Good variety of power keywords used.");
  if (keywordResult.matched.length >= 5) strengths.push(`${keywordResult.matched.length} relevant keywords matched.`);
  if (sectionResult.bonus.length > 0) strengths.push(`Bonus sections included: ${sectionResult.bonus.join(", ")}.`);
  if (readabilityResult.score >= 80) strengths.push("Good readability and clarity.");

  // ATS compatibility
  const atsIssues: string[] = [];
  if (formatResult.hasTables) atsIssues.push("Tables detected — ATS may not parse correctly.");
  if (formatResult.hasImages) atsIssues.push("Images/graphics detected — ATS will skip these.");
  if (formatResult.hasHeaderFooterIssues) atsIssues.push("Header/footer content may be skipped by ATS.");

  return {
    overallScore,
    grade,
    breakdown: {
      format: formatResult.score,
      keywords: keywordResult.score,
      impact: impactResult.score,
      sections: sectionResult.score,
      readability: readabilityResult.score,
    },
    gaps: categorizedGaps,
    strengths,
    keywordMatch: jobDescription
      ? {
          matched: keywordResult.matched,
          missing: keywordResult.missing,
          partial: keywordResult.partial,
        }
      : undefined,
    sectionFeedback: sectionResult.feedback,
    atsCompatibility: {
      isCompatible: atsIssues.length === 0,
      issues: atsIssues,
    },
  };
}

export { analyzeFormat, analyzeKeywords, analyzeImpact, analyzeSections, analyzeReadability };
