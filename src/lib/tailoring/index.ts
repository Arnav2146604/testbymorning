import type { ParsedResume } from "@/types/resume";
import { analyzeJobDescription } from "./jd-analyzer";
import type { JDAnalysis } from "@/types/ats";
import { rewriteResume, type TailoredOutput } from "./rewriter";
import { runATSScan } from "@/lib/ats-engine";

export interface TailoringResult {
  tailoredContent: TailoredOutput;
  originalScore: number;
  tailoredScore: number;
  keywordsAdded: string[];
  bulletsRewritten: number;
  iterationCount: number;
  jdAnalysis: JDAnalysis;
}

export async function tailorResume(
  rawText: string,
  parsedData: ParsedResume,
  jdText: string,
  maxIterations: number = 3
): Promise<TailoringResult> {
  // Step 1: Analyze JD
  const jdAnalysis = await analyzeJobDescription(jdText);

  // Step 2: Get original ATS score
  const originalScan = runATSScan(rawText, parsedData, jdText);
  const originalScore = originalScan.overallScore;

  // Step 3: Rewrite resume (with optional re-iterations)
  let tailoredContent = await rewriteResume(parsedData, jdAnalysis, jdText);
  let iterationCount = 1;

  // Step 4: Re-score and iterate if needed
  const tailoredText = buildTextFromTailored(tailoredContent, parsedData);
  const tailoredParsed: ParsedResume = {
    ...parsedData,
    summary: tailoredContent.summary,
    experience: tailoredContent.experience.map((exp) => ({
      ...exp,
      location: exp.location || null,
    })),
    skills: {
      ...parsedData.skills,
      ...tailoredContent.skills,
      languages: parsedData.skills.languages,
    },
  };

  let tailoredScan = runATSScan(tailoredText, tailoredParsed, jdText);

  while (tailoredScan.overallScore < 90 && iterationCount < maxIterations) {
    tailoredContent = await rewriteResume(tailoredParsed, jdAnalysis, jdText);
    iterationCount++;

    const newText = buildTextFromTailored(tailoredContent, parsedData);
    const newParsed: ParsedResume = {
      ...parsedData,
      summary: tailoredContent.summary,
      experience: tailoredContent.experience.map((exp) => ({
        ...exp,
        location: exp.location || null,
      })),
      skills: {
        ...parsedData.skills,
        ...tailoredContent.skills,
        languages: parsedData.skills.languages,
      },
    };
    tailoredScan = runATSScan(newText, newParsed, jdText);
  }

  return {
    tailoredContent,
    originalScore,
    tailoredScore: tailoredScan.overallScore,
    keywordsAdded: tailoredContent.keywordsAdded,
    bulletsRewritten: tailoredContent.bulletsRewritten,
    iterationCount,
    jdAnalysis,
  };
}

function buildTextFromTailored(content: TailoredOutput, original: ParsedResume): string {
  const parts: string[] = [];

  if (original.name) parts.push(original.name);
  if (original.email) parts.push(original.email);
  if (original.phone) parts.push(original.phone);

  if (content.summary) {
    parts.push("\nProfessional Summary");
    parts.push(content.summary);
  }

  parts.push("\nExperience");
  for (const exp of content.experience) {
    parts.push(`\n${exp.title} | ${exp.company}`);
    parts.push(`${exp.startDate} - ${exp.endDate}`);
    for (const bullet of exp.bullets) {
      parts.push(`• ${bullet}`);
    }
  }

  parts.push("\nEducation");
  for (const edu of original.education) {
    parts.push(`${edu.degree} — ${edu.institution} (${edu.year})`);
  }

  parts.push("\nSkills");
  if (content.skills.technical.length) parts.push(`Technical: ${content.skills.technical.join(", ")}`);
  if (content.skills.soft.length) parts.push(`Soft Skills: ${content.skills.soft.join(", ")}`);
  if (content.skills.tools.length) parts.push(`Tools: ${content.skills.tools.join(", ")}`);

  return parts.join("\n");
}

export { analyzeJobDescription, rewriteResume };
