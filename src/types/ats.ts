export interface ATSScoreBreakdown {
  format: number;
  keywords: number;
  impact: number;
  sections: number;
  readability: number;
}

export interface ATSScanResult {
  overallScore: number;
  grade: "A+" | "A" | "B+" | "B" | "C" | "D" | "F";
  breakdown: ATSScoreBreakdown;
  gaps: {
    critical: Gap[];
    important: Gap[];
    minor: Gap[];
  };
  strengths: string[];
  keywordMatch?: {
    matched: string[];
    missing: string[];
    partial: string[];
  };
  sectionFeedback: Record<
    string,
    {
      score: number;
      feedback: string;
      suggestions: string[];
    }
  >;
  atsCompatibility: {
    isCompatible: boolean;
    issues: string[];
  };
}

export interface Gap {
  type: "keyword" | "format" | "impact" | "section" | "readability";
  severity: "critical" | "important" | "minor";
  description: string;
  suggestion: string;
  section?: string;
  scoreImpact: number;
}

export interface JDAnalysis {
  title: string;
  company: string;
  seniorityLevel: string;
  requiredSkills: Array<{
    skill: string;
    category: "MUST_HAVE" | "NICE_TO_HAVE" | "SOFT_SKILL";
  }>;
  softSkills: string[];
  responsibilities: string[];
  qualifications: string[];
  keywords: string[];
  companyCulture: string[];
}
