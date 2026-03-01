import type { AnalysisInput, ReadabilityAnalysis } from "./types";

const FIRST_PERSON_PRONOUNS = [" i ", " my ", " me ", " mine ", " myself "];

export function analyzeReadability(input: AnalysisInput | string): ReadabilityAnalysis {
  const rawText = typeof input === "string" ? input : input.rawText;
  const issues: string[] = [];
  let score = 100;

  const textLower = ` ${rawText.toLowerCase()} `;

  // Average sentence length
  const sentences = rawText.split(/[.!?]+/).filter((s) => s.trim().length > 10);
  const avgWords = sentences.reduce((sum, s) => sum + s.trim().split(/\s+/).length, 0) / Math.max(1, sentences.length);

  if (avgWords < 8) {
    score -= 10;
    issues.push("Sentences are too short. Add more context to your bullet points.");
  } else if (avgWords > 30) {
    score -= 15;
    issues.push("Sentences are too long. Keep bullet points to 1-2 lines.");
  }

  // First-person pronouns
  const hasPronouns = FIRST_PERSON_PRONOUNS.some((p) => textLower.includes(p));
  if (hasPronouns) {
    score -= 10;
    issues.push('Avoid first-person pronouns ("I", "my"). Use action verbs instead.');
  }

  // Buzzword stuffing
  const wordCount = rawText.split(/\s+/).length;
  const buzzwords = [
    "synergy", "innovative", "dynamic", "passionate", "self-starter",
    "go-getter", "team player", "hard-working", "detail-oriented",
    "results-oriented", "think outside the box",
  ];
  const buzzwordCount = buzzwords.filter((bw) => textLower.includes(bw)).length;
  const hasBuzzwordStuffing = buzzwordCount > 3 || (buzzwordCount / wordCount) > 0.02;
  if (hasBuzzwordStuffing) {
    score -= 15;
    issues.push("Too many generic buzzwords. Replace with specific achievements and skills.");
  }

  // Tense consistency (check experience bullets)
  const pastTenseVerbs = (rawText.match(/\b\w+ed\b/g) || []).length;
  const presentTenseVerbs = (rawText.match(/\b(?:manage|develop|create|build|lead|design|implement)\b/gi) || []).length;
  const consistentTense = pastTenseVerbs > presentTenseVerbs * 2 || presentTenseVerbs > pastTenseVerbs * 2;
  if (!consistentTense && pastTenseVerbs > 3 && presentTenseVerbs > 3) {
    score -= 5;
    issues.push("Inconsistent verb tense. Use past tense for previous roles, present for current.");
  }

  // Bullet point length check
  const bullets = rawText.split("\n").filter((l) => /^[\s]*[-•▪]/.test(l) || /^\s*\d+\./.test(l));
  const longBullets = bullets.filter((b) => b.split(/\s+/).length > 30).length;
  if (longBullets > 2) {
    score -= 5;
    issues.push(`${longBullets} bullet points are too long. Keep each to 1-2 lines.`);
  }

  // Spelling heuristic (common misspellings)
  const commonMisspellings = [
    "recieved", "managment", "developped", "acheived", "implemeted",
    "responsibe", "proffesional", "sucessful", "experiance", "anaylsis",
  ];
  const misspellingCount = commonMisspellings.filter((m) => textLower.includes(m)).length;
  if (misspellingCount > 0) {
    score -= misspellingCount * 5;
    issues.push(`Potential spelling errors detected (${misspellingCount}). Proofread carefully.`);
  }

  score = Math.max(0, Math.min(100, score));

  return {
    score,
    avgSentenceLength: Math.round(avgWords),
    hasPronouns,
    hasBuzzwordStuffing,
    consistentTense,
    issues,
    gaps: issues.map((msg) => ({ message: msg })),
  };
}
