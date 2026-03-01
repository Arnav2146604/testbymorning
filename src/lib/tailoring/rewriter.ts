import { callClaudeJSON } from "@/lib/ai/claude";
import { TAILORING_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import type { ParsedResume } from "@/types/resume";
import type { JDAnalysis } from "@/types/ats";

export interface TailoredOutput {
  summary: string;
  experience: Array<{
    title: string;
    company: string;
    location: string | null;
    startDate: string;
    endDate: string;
    bullets: string[];
  }>;
  skills: {
    technical: string[];
    soft: string[];
    tools: string[];
  };
  keywordsAdded: string[];
  bulletsRewritten: number;
}

export async function rewriteResume(
  parsedData: ParsedResume,
  jdAnalysis: JDAnalysis,
  jdText: string
): Promise<TailoredOutput> {
  const userMessage = `
ORIGINAL RESUME:
${JSON.stringify(parsedData, null, 2)}

JOB DESCRIPTION ANALYSIS:
${JSON.stringify(jdAnalysis, null, 2)}

RAW JOB DESCRIPTION:
${jdText}

Rewrite the resume to be optimally tailored for this specific position. Follow all rules in the system prompt.
`;

  const result = await callClaudeJSON<TailoredOutput>(
    TAILORING_SYSTEM_PROMPT,
    userMessage,
    { maxTokens: 4096, temperature: 0.4 }
  );

  return {
    summary: result.summary || parsedData.summary || "",
    experience: result.experience || parsedData.experience,
    skills: result.skills || parsedData.skills,
    keywordsAdded: result.keywordsAdded || [],
    bulletsRewritten: result.bulletsRewritten || 0,
  };
}
