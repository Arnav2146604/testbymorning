import type { AnalysisInput, ImpactAnalysis } from "./types";

const STRONG_ACTION_VERBS = [
  "led", "built", "designed", "scaled", "automated", "architected",
  "developed", "launched", "implemented", "created", "pioneered",
  "spearheaded", "established", "transformed", "negotiated",
  "delivered", "generated", "optimized", "reduced", "increased",
  "improved", "streamlined", "mentored", "directed", "managed",
];

const WEAK_PHRASES = [
  "responsible for",
  "duties include",
  "duties included",
  "helped with",
  "assisted with",
  "was involved in",
  "participated in",
  "worked on",
  "was part of",
  "tasked with",
  "various projects",
  "day-to-day",
  "miscellaneous",
  "etc.",
];

const METRIC_PATTERNS = [
  /\d+%/,
  /\$[\d,.]+[KMBkmb]?/,
  /₹[\d,.]+[KMBLCrkcr]*/,
  /\b\d+x\b/,
  /\b\d+\+?\s*(?:users|clients|customers|employees|teams|projects|deals)/i,
  /\b(?:reduced|increased|improved|grew|boosted|saved)\s.*?\b\d/i,
];

export function analyzeImpact(input: AnalysisInput | string): ImpactAnalysis {
  const allBullets: string[] = [];

  if (typeof input === "string") {
    for (const line of input.split("\n")) {
      const trimmed = line.trim();
      if (/^[•\-\*▪◦●]/.test(trimmed)) {
        allBullets.push(trimmed.replace(/^[•\-\*▪◦●]\s*/, ""));
      }
    }
  } else {
    for (const exp of input.parsedData.experience) {
      allBullets.push(...exp.bullets);
    }
  }

  if (allBullets.length === 0) {
    return {
      score: 0,
      strongBullets: 0,
      weakBullets: 0,
      totalBullets: 0,
      hasQuantifiedMetrics: false,
      actionVerbUsage: 0,
      weakPhrases: ["No bullet points found in experience section."],
      strengths: [],
    };
  }

  let strongBullets = 0;
  let weakBullets = 0;
  const foundWeakPhrases: string[] = [];
  let metricsCount = 0;
  let actionVerbCount = 0;

  for (const bullet of allBullets) {
    const bulletLower = bullet.toLowerCase().trim();
    let bulletScore = 0;

    // Check for strong action verb at start
    const firstWord = bulletLower.split(/\s+/)[0]?.replace(/[^a-z]/g, "");
    if (STRONG_ACTION_VERBS.includes(firstWord)) {
      bulletScore += 2;
      actionVerbCount++;
    }

    // Check for quantified metrics
    const hasMetric = METRIC_PATTERNS.some((p) => p.test(bullet));
    if (hasMetric) {
      bulletScore += 3;
      metricsCount++;
    }

    // Check for result/outcome language
    const resultWords = ["resulting in", "leading to", "which", "enabling", "achieving"];
    if (resultWords.some((w) => bulletLower.includes(w))) {
      bulletScore += 1;
    }

    // Check for weak phrases
    for (const weak of WEAK_PHRASES) {
      if (bulletLower.includes(weak)) {
        bulletScore -= 2;
        if (!foundWeakPhrases.includes(weak)) {
          foundWeakPhrases.push(weak);
        }
      }
    }

    // Check bullet length (too short = vague, too long = unfocused)
    const wordCount = bullet.split(/\s+/).length;
    if (wordCount >= 8 && wordCount <= 25) {
      bulletScore += 1;
    }

    if (bulletScore >= 3) {
      strongBullets++;
    } else if (bulletScore <= 0) {
      weakBullets++;
    }
  }

  const totalBullets = allBullets.length;
  const strongRatio = totalBullets > 0 ? strongBullets / totalBullets : 0;
  const actionVerbUsage = totalBullets > 0 ? actionVerbCount / totalBullets : 0;

  // Score: percentage of strong bullets * 100
  let score = Math.round(strongRatio * 60 + actionVerbUsage * 20 + (metricsCount > 0 ? 20 : 0));
  score = Math.min(100, Math.max(0, score));

  const strengths: string[] = [];
  if (actionVerbCount > totalBullets * 0.5) strengths.push("Strong use of action verbs throughout experience bullets.");
  if (metricsCount > 0) strengths.push(`${metricsCount} bullet points contain quantified metrics.`);
  if (strongBullets > totalBullets * 0.5) strengths.push("Majority of bullets demonstrate strong impact.");

  return {
    score,
    strongBullets,
    weakBullets,
    totalBullets,
    hasQuantifiedMetrics: metricsCount > 0,
    actionVerbUsage: Math.round(actionVerbUsage * 100),
    weakPhrases: foundWeakPhrases,
    strengths,
  };
}
