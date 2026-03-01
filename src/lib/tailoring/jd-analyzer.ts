import { callClaudeJSON } from "@/lib/ai/claude";
import { JD_ANALYZER_PROMPT } from "@/lib/ai/prompts";
import type { JDAnalysis } from "@/types/ats";

export async function analyzeJobDescription(jdText: string): Promise<JDAnalysis> {
  const result = await callClaudeJSON<JDAnalysis>(
    JD_ANALYZER_PROMPT,
    `Analyze this job description:\n\n${jdText}`,
    { maxTokens: 2048, temperature: 0.1 }
  );

  return {
    title: result.title || "Unknown",
    company: result.company || "Unknown",
    seniorityLevel: result.seniorityLevel || "mid",
    requiredSkills: result.requiredSkills || [],
    softSkills: result.softSkills || [],
    responsibilities: result.responsibilities || [],
    qualifications: result.qualifications || [],
    keywords: result.keywords || [],
    companyCulture: result.companyCulture || [],
  };
}
