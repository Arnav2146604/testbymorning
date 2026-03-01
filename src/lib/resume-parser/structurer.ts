import { callClaudeJSON } from "@/lib/ai/claude";
import { RESUME_STRUCTURER_PROMPT } from "@/lib/ai/prompts";
import type { ParsedResume } from "@/types/resume";

const DEFAULT_RESUME: ParsedResume = {
  name: "",
  email: "",
  phone: null,
  location: null,
  linkedin: null,
  website: null,
  summary: null,
  experience: [],
  education: [],
  skills: { technical: [], soft: [], tools: [], languages: [] },
  certifications: [],
  projects: [],
};

export async function structureResume(rawText: string): Promise<ParsedResume> {
  try {
    // First, try quick regex extraction for basic fields
    const quickParse = quickExtract(rawText);

    // Then use LLM for comprehensive structuring
    const structured = await callClaudeJSON<ParsedResume>(
      RESUME_STRUCTURER_PROMPT,
      `Here is the raw text from a resume:\n\n${rawText}`,
      { maxTokens: 4096, temperature: 0.1 }
    );

    // Merge: LLM result takes precedence, quick parse fills gaps
    return {
      name: structured.name || quickParse.name || "",
      email: structured.email || quickParse.email || "",
      phone: structured.phone || quickParse.phone,
      location: structured.location || quickParse.location,
      linkedin: structured.linkedin || quickParse.linkedin,
      website: structured.website,
      summary: structured.summary,
      experience: structured.experience || [],
      education: structured.education || [],
      skills: {
        technical: structured.skills?.technical || [],
        soft: structured.skills?.soft || [],
        tools: structured.skills?.tools || [],
        languages: structured.skills?.languages || [],
      },
      certifications: structured.certifications || [],
      projects: structured.projects || [],
    };
  } catch (error) {
    console.error("Resume structuring error:", error);
    // Fallback to quick extraction
    return quickExtract(rawText);
  }
}

function quickExtract(text: string): ParsedResume {
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/[\+]?[\d][\d\s()-]{8,15}/);
  const linkedinMatch = text.match(/linkedin\.com\/in\/[\w-]+/);

  // Try to get name from first non-empty line
  const lines = text.split("\n").filter((l) => l.trim());
  const name = lines[0]?.trim().replace(/[^a-zA-Z\s.]/g, "").trim() || "";

  return {
    ...DEFAULT_RESUME,
    name,
    email: emailMatch?.[0] || "",
    phone: phoneMatch?.[0]?.trim() || null,
    linkedin: linkedinMatch ? `https://${linkedinMatch[0]}` : null,
  };
}
