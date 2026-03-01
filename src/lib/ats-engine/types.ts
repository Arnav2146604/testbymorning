export interface AnalysisInput {
  rawText: string;
  parsedData: import("@/types/resume").ParsedResume;
  jobDescription?: string;
}

export interface FormatAnalysis {
  score: number;
  pageCount: number;
  hasStandardSections: boolean;
  hasTables: boolean;
  hasImages: boolean;
  hasHeaderFooterIssues: boolean;
  hasConsistentDates: boolean;
  hasContactInfo: boolean;
  issues: string[];
  gaps: string[];
  strengths: string[];
}

export interface KeywordAnalysis {
  score: number;
  matched: string[];
  missing: string[];
  partial: string[];
  density: number;
  powerKeywords: string[];
  gaps: { message: string }[];
}

export interface ImpactAnalysis {
  score: number;
  strongBullets: number;
  weakBullets: number;
  totalBullets: number;
  hasQuantifiedMetrics: boolean;
  actionVerbUsage: number;
  weakPhrases: string[];
  strengths: string[];
}

export interface SectionAnalysis {
  score: number;
  present: string[];
  missing: string[];
  bonus: string[];
  feedback: Record<string, { score: number; feedback: string; suggestions: string[] }>;
  gaps: string[];
}

export interface ReadabilityAnalysis {
  score: number;
  avgSentenceLength: number;
  hasPronouns: boolean;
  hasBuzzwordStuffing: boolean;
  consistentTense: boolean;
  issues: string[];
  gaps: { message: string }[];
}
