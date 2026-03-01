import type { AnalysisInput, KeywordAnalysis } from "./types";

const POWER_KEYWORDS = [
  "led", "managed", "developed", "designed", "built", "created", "launched",
  "implemented", "optimized", "automated", "scaled", "delivered", "achieved",
  "improved", "reduced", "increased", "generated", "streamlined", "architected",
  "mentored", "negotiated", "transformed", "pioneered", "spearheaded",
];

const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  technology: [
    "agile", "scrum", "CI/CD", "DevOps", "cloud", "microservices", "API",
    "REST", "GraphQL", "machine learning", "data pipeline", "kubernetes",
    "docker", "terraform", "monitoring", "deployment", "testing",
  ],
  finance: [
    "financial modeling", "risk management", "compliance", "audit",
    "P&L", "revenue", "portfolio", "valuation", "derivatives",
    "regulatory", "due diligence", "investment", "trading",
  ],
  marketing: [
    "SEO", "SEM", "content strategy", "brand", "analytics", "conversion",
    "engagement", "campaign", "ROI", "KPI", "social media", "growth",
    "acquisition", "retention", "funnel",
  ],
  consulting: [
    "stakeholder management", "strategy", "client-facing", "deliverable",
    "business development", "proposal", "workshop", "framework",
    "analysis", "recommendation", "presentation",
  ],
  general: [
    "leadership", "communication", "problem-solving", "collaboration",
    "cross-functional", "deadline", "budget", "project management",
    "team", "strategic", "initiative", "results-driven",
  ],
};

export function analyzeKeywords(input: AnalysisInput | string, jdArg?: string): KeywordAnalysis {
  const rawText = typeof input === "string" ? input : input.rawText;
  const parsedData = typeof input === "string" ? undefined : input.parsedData;
  const jobDescription = typeof input === "string" ? jdArg : input.jobDescription;
  const textLower = rawText.toLowerCase();

  if (jobDescription) {
    return analyzeAgainstJD(textLower, parsedData, jobDescription);
  }

  return analyzeGeneric(textLower, parsedData);
}

function analyzeGeneric(
  textLower: string,
  parsedData?: import("@/types/resume").ParsedResume
): KeywordAnalysis {
  const allIndustryKeywords = Object.values(INDUSTRY_KEYWORDS).flat();
  const matched: string[] = [];
  const missing: string[] = [];

  // Check power keywords
  const powerKeywordsFound = POWER_KEYWORDS.filter((kw) => textLower.includes(kw));

  // Check industry keywords
  for (const keyword of allIndustryKeywords) {
    if (textLower.includes(keyword.toLowerCase())) {
      matched.push(keyword);
    }
  }

  // Check skills from resume
  const allSkills = parsedData
    ? [...parsedData.skills.technical, ...parsedData.skills.soft, ...parsedData.skills.tools]
    : [];

  // Calculate density
  const wordCount = textLower.split(/\s+/).length;
  const keywordCount = matched.length + powerKeywordsFound.length;
  const density = wordCount > 0 ? keywordCount / wordCount : 0;

  // Score calculation
  let score = 0;
  score += Math.min(30, powerKeywordsFound.length * 3); // Power keywords
  score += Math.min(40, matched.length * 2); // Industry keywords
  score += Math.min(20, allSkills.length * 2); // Listed skills
  score += density > 0.02 && density < 0.15 ? 10 : 0; // Healthy density

  score = Math.min(100, score);

  return {
    score,
    matched,
    missing,
    partial: [],
    density: Math.round(density * 100) / 100,
    powerKeywords: powerKeywordsFound,
    gaps: missing.map((kw) => ({ message: `Missing keyword: "${kw}"` })),
  };
}

function analyzeAgainstJD(
  textLower: string,
  parsedData: import("@/types/resume").ParsedResume | undefined,
  jd: string
): KeywordAnalysis {
  const jdLower = jd.toLowerCase();
  const matched: string[] = [];
  const missing: string[] = [];
  const partial: string[] = [];

  // Extract key terms from JD (simple extraction)
  const jdWords = jdLower.match(/\b[a-z][a-z+#./-]{2,}\b/g) || [];
  const jdPhrases = extractPhrases(jdLower);

  // Count word frequency in JD
  const wordFreq: Record<string, number> = {};
  for (const word of jdWords) {
    wordFreq[word] = (wordFreq[word] || 0) + 1;
  }

  // Get important JD keywords (appear 2+ times or are in known keyword lists)
  const allKnown = [
    ...Object.values(INDUSTRY_KEYWORDS).flat(),
    ...POWER_KEYWORDS,
  ].map((k) => k.toLowerCase());

  const importantKeywords = new Set<string>();
  for (const [word, count] of Object.entries(wordFreq)) {
    if (count >= 2 || allKnown.includes(word)) {
      importantKeywords.add(word);
    }
  }

  // Add multi-word phrases from JD
  for (const phrase of jdPhrases) {
    importantKeywords.add(phrase);
  }

  // Match against resume
  for (const keyword of importantKeywords) {
    if (textLower.includes(keyword)) {
      matched.push(keyword);
    } else {
      // Check for partial matches (synonyms or similar terms)
      const isPartial = checkPartialMatch(keyword, textLower);
      if (isPartial) {
        partial.push(keyword);
      } else {
        missing.push(keyword);
      }
    }
  }

  const totalImportant = importantKeywords.size;
  const matchRatio = totalImportant > 0 ? matched.length / totalImportant : 0;
  const partialRatio = totalImportant > 0 ? partial.length / totalImportant : 0;

  const score = Math.min(
    100,
    Math.round(matchRatio * 70 + partialRatio * 20 + 10)
  );

  const wordCount = textLower.split(/\s+/).length;
  const density = wordCount > 0 ? matched.length / wordCount : 0;

  const dedupedMissing = [...new Set(missing)].slice(0, 15);

  return {
    score,
    matched: [...new Set(matched)],
    missing: dedupedMissing,
    partial: [...new Set(partial)],
    density: Math.round(density * 100) / 100,
    powerKeywords: POWER_KEYWORDS.filter((kw) => textLower.includes(kw)),
    gaps: dedupedMissing.map((kw) => ({ message: `Missing keyword: "${kw}"` })),
  };
}

function extractPhrases(text: string): string[] {
  const phrases: string[] = [];
  const knownPhrases = [
    "machine learning", "deep learning", "data science", "project management",
    "product management", "business development", "stakeholder management",
    "cross-functional", "full stack", "front end", "back end", "user experience",
    "data analysis", "cloud computing", "system design", "technical leadership",
    "agile methodology", "continuous integration", "version control",
    "test driven", "object oriented", "design patterns", "distributed systems",
  ];

  for (const phrase of knownPhrases) {
    if (text.includes(phrase)) {
      phrases.push(phrase);
    }
  }

  return phrases;
}

function checkPartialMatch(keyword: string, text: string): boolean {
  const synonyms: Record<string, string[]> = {
    javascript: ["js", "node.js", "nodejs", "typescript", "ts"],
    python: ["py", "django", "flask"],
    "machine learning": ["ml", "ai", "artificial intelligence"],
    "project management": ["pm", "program management"],
    leadership: ["led", "managed", "mentored"],
    communication: ["presented", "communicated", "collaborated"],
    agile: ["scrum", "kanban", "sprint"],
  };

  const kwSynonyms = synonyms[keyword] || [];
  return kwSynonyms.some((syn) => text.includes(syn));
}
