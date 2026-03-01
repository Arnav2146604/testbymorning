/**
 * Match Scoring Algorithm
 * Compares a structured resume against a job description to produce a match percentage.
 * Uses keyword overlap, skill matching, experience alignment, and semantic similarity.
 */

import type { StructuredResume } from "@/types/resume";

export interface MatchResult {
  matchScore: number; // 0-100
  breakdown: {
    skillMatch: number;
    experienceMatch: number;
    educationMatch: number;
    keywordMatch: number;
  };
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
}

// Common tech skills and their aliases
const SKILL_ALIASES: Record<string, string[]> = {
  javascript: ["js", "es6", "es2015", "ecmascript"],
  typescript: ["ts"],
  react: ["reactjs", "react.js"],
  angular: ["angularjs", "angular.js"],
  vue: ["vuejs", "vue.js"],
  node: ["nodejs", "node.js"],
  python: ["py", "python3"],
  java: ["jdk", "jvm"],
  "c++": ["cpp", "cplusplus"],
  "c#": ["csharp", "c-sharp", "dotnet", ".net"],
  aws: ["amazon web services"],
  gcp: ["google cloud", "google cloud platform"],
  azure: ["microsoft azure"],
  docker: ["containerization"],
  kubernetes: ["k8s"],
  "ci/cd": ["cicd", "continuous integration", "continuous deployment"],
  sql: ["mysql", "postgresql", "postgres", "mssql"],
  nosql: ["mongodb", "dynamodb", "cassandra", "redis"],
  "machine learning": ["ml", "deep learning", "dl"],
  "artificial intelligence": ["ai"],
  agile: ["scrum", "kanban"],
  git: ["github", "gitlab", "version control"],
  rest: ["restful", "rest api"],
  graphql: ["gql"],
};

// Experience level keywords
const SENIORITY_KEYWORDS: Record<string, string[]> = {
  entry: ["fresher", "junior", "entry level", "entry-level", "0-1 year", "0-2 years", "graduate"],
  mid: ["mid level", "mid-level", "2-5 years", "3-5 years", "2+ years", "3+ years"],
  senior: ["senior", "lead", "5+ years", "6+ years", "7+ years", "8+ years", "principal"],
  executive: ["director", "vp", "cto", "ceo", "head of", "chief", "10+ years"],
};

export function calculateMatchScore(
  resume: StructuredResume,
  jobDescription: string
): MatchResult {
  const jdLower = jobDescription.toLowerCase();
  const jdWords = extractWords(jdLower);

  // 1. Skill matching (40% weight)
  const { score: skillScore, matched, missing } = matchSkills(resume, jdLower);

  // 2. Experience matching (25% weight)
  const experienceScore = matchExperience(resume, jdLower);

  // 3. Education matching (15% weight)
  const educationScore = matchEducation(resume, jdLower);

  // 4. Keyword overlap (20% weight)
  const keywordScore = matchKeywords(resume, jdWords);

  // Weighted total
  const matchScore = Math.round(
    skillScore * 0.4 +
    experienceScore * 0.25 +
    educationScore * 0.15 +
    keywordScore * 0.2
  );

  // Generate suggestions
  const suggestions: string[] = [];
  if (missing.length > 0) {
    suggestions.push(`Add these missing skills: ${missing.slice(0, 5).join(", ")}`);
  }
  if (experienceScore < 60) {
    suggestions.push("Highlight relevant experience that aligns with the job requirements");
  }
  if (keywordScore < 50) {
    suggestions.push("Use more keywords from the job description in your resume");
  }
  if (skillScore >= 80 && experienceScore >= 70) {
    suggestions.push("Strong match! Tailor your resume to emphasize your most relevant achievements");
  }

  return {
    matchScore: Math.min(100, Math.max(0, matchScore)),
    breakdown: {
      skillMatch: Math.round(skillScore),
      experienceMatch: Math.round(experienceScore),
      educationMatch: Math.round(educationScore),
      keywordMatch: Math.round(keywordScore),
    },
    matchedSkills: matched,
    missingSkills: missing,
    suggestions,
  };
}

function matchSkills(
  resume: StructuredResume,
  jdLower: string
): { score: number; matched: string[]; missing: string[] } {
  // Extract skills from JD
  const jdSkills = extractSkillsFromText(jdLower);

  // Extract skills from resume
  const resumeSkills = new Set<string>();
  
  // From explicit skills section
  if (resume.skills) {
    resume.skills.forEach((s) => {
      resumeSkills.add(s.toLowerCase());
      // Add aliases
      const alias = findCanonicalSkill(s.toLowerCase());
      if (alias) resumeSkills.add(alias);
    });
  }

  // From experience descriptions
  if (resume.experience) {
    resume.experience.forEach((exp) => {
      exp.bullets?.forEach((bullet) => {
        extractSkillsFromText(bullet.toLowerCase()).forEach((s) => resumeSkills.add(s));
      });
    });
  }

  const matched: string[] = [];
  const missing: string[] = [];

  jdSkills.forEach((skill) => {
    const canonical = findCanonicalSkill(skill);
    const hasSkill =
      resumeSkills.has(skill) ||
      (canonical !== null && resumeSkills.has(canonical)) ||
      Array.from(resumeSkills).some((rs) => {
        const rsCanon = findCanonicalSkill(rs);
        return (canonical !== null && rsCanon !== null && rsCanon === canonical) || rs.includes(skill) || skill.includes(rs);
      });

    if (hasSkill) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  });

  const total = jdSkills.length || 1;
  const score = (matched.length / total) * 100;

  return { score: Math.min(100, score), matched, missing };
}

function matchExperience(resume: StructuredResume, jdLower: string): number {
  let score = 50; // Base score

  // Detect required seniority from JD
  let requiredLevel = "mid";
  for (const [level, keywords] of Object.entries(SENIORITY_KEYWORDS)) {
    if (keywords.some((kw) => jdLower.includes(kw))) {
      requiredLevel = level;
      break;
    }
  }

  // Calculate resume experience years
  const totalYears = calculateTotalYears(resume);

  // Compare
  const levelYears: Record<string, number> = {
    entry: 1,
    mid: 3,
    senior: 6,
    executive: 10,
  };

  const required = levelYears[requiredLevel] || 3;
  const ratio = totalYears / required;

  if (ratio >= 1) {
    score = Math.min(100, 70 + ratio * 10);
  } else if (ratio >= 0.5) {
    score = 40 + ratio * 40;
  } else {
    score = ratio * 60;
  }

  // Bonus for relevant job titles
  if (resume.experience) {
    const jdTitle = extractJobTitle(jdLower);
    resume.experience.forEach((exp) => {
      if (exp.title && titleSimilarity(exp.title.toLowerCase(), jdTitle) > 0.5) {
        score += 10;
      }
    });
  }

  return Math.min(100, score);
}

function matchEducation(resume: StructuredResume, jdLower: string): number {
  let score = 60; // Base score (many jobs don't strictly need specific education)

  const degreeKeywords = ["bachelor", "master", "phd", "mba", "b.tech", "m.tech", "b.e", "m.e", "bca", "mca"];
  const requiredDegrees = degreeKeywords.filter((d) => jdLower.includes(d));

  if (requiredDegrees.length === 0) return 80; // No specific education required

  if (resume.education) {
    const resumeEdu = resume.education
      .map((e) => `${e.degree} ${e.field} ${e.institution}`.toLowerCase())
      .join(" ");

    const hasMatch = requiredDegrees.some((d) => resumeEdu.includes(d));
    if (hasMatch) score = 90;

    // Check specific fields
    const fieldKeywords = [
      "computer science", "engineering", "information technology", "it",
      "electronics", "mathematics", "statistics", "data science",
      "business", "commerce", "finance", "marketing",
    ];

    const requiredFields = fieldKeywords.filter((f) => jdLower.includes(f));
    const hasFieldMatch = requiredFields.some((f) => resumeEdu.includes(f));
    if (hasFieldMatch) score = Math.max(score, 85);
  }

  return score;
}

function matchKeywords(resume: StructuredResume, jdWords: string[]): number {
  // Build resume text
  const resumeText = buildResumeText(resume).toLowerCase();
  const resumeWords = new Set(extractWords(resumeText));

  // Filter JD words to meaningful ones (3+ chars, not common words)
  const stopWords = new Set([
    "the", "and", "for", "are", "but", "not", "you", "all", "can", "had",
    "her", "was", "one", "our", "out", "has", "have", "been", "some", "them",
    "than", "its", "over", "such", "that", "with", "will", "this", "from",
    "they", "what", "which", "their", "about", "would", "make", "like",
    "should", "could", "other", "into", "more", "also", "must", "work",
    "well", "good", "experience", "team", "role", "company", "position",
    "ability", "strong", "including", "working", "knowledge", "skills",
    "required", "preferred", "years", "responsible",
  ]);

  const meaningfulJdWords = jdWords.filter(
    (w) => w.length >= 3 && !stopWords.has(w)
  );

  const uniqueJd = [...new Set(meaningfulJdWords)];
  if (uniqueJd.length === 0) return 50;

  const matched = uniqueJd.filter((w) => resumeWords.has(w));
  return Math.min(100, (matched.length / uniqueJd.length) * 100);
}

// Helper functions

function extractWords(text: string): string[] {
  return text
    .replace(/[^\w\s+#.-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0);
}

function extractSkillsFromText(text: string): string[] {
  const skills: string[] = [];
  const allSkills = Object.keys(SKILL_ALIASES);

  // Check for multi-word skills first
  allSkills.forEach((skill) => {
    if (text.includes(skill)) skills.push(skill);
    SKILL_ALIASES[skill]?.forEach((alias) => {
      if (text.includes(alias)) skills.push(skill);
    });
  });

  // Also extract capitalized terms and tech patterns
  const techPatterns = text.match(
    /\b(?:react|angular|vue|node|python|java|ruby|go|rust|swift|kotlin|flutter|django|flask|express|spring|laravel|rails|next\.?js|nuxt|svelte|docker|kubernetes|aws|gcp|azure|terraform|jenkins|git|sql|nosql|mongodb|redis|elasticsearch|kafka|graphql|rest|api|html|css|sass|less|webpack|vite|typescript|javascript|c\+\+|c#|\.net|php|perl|scala|haskell|r|matlab|tableau|power\s?bi|figma|sketch|jira|confluence|agile|scrum|kanban|devops|ci\/cd|tdd|bdd|microservices|blockchain|iot|ar|vr|nlp|cv|ml|ai|deep\s?learning|tensorflow|pytorch|pandas|numpy|scikit|hadoop|spark|airflow|dbt|snowflake|bigquery|redshift|linux|unix|bash|powershell|nginx|apache)\b/gi
  );

  if (techPatterns) {
    techPatterns.forEach((p) => {
      const lower = p.toLowerCase();
      if (!skills.includes(lower)) skills.push(lower);
    });
  }

  return [...new Set(skills)];
}

function findCanonicalSkill(skill: string): string | null {
  for (const [canonical, aliases] of Object.entries(SKILL_ALIASES)) {
    if (canonical === skill || aliases.includes(skill)) return canonical;
  }
  return null;
}

function calculateTotalYears(resume: StructuredResume): number {
  if (!resume.experience || resume.experience.length === 0) return 0;

  let totalMonths = 0;
  resume.experience.forEach((exp) => {
    if (exp.startDate) {
      const start = new Date(exp.startDate);
      const end = exp.endDate ? new Date(exp.endDate) : new Date();
      const months = (end.getFullYear() - start.getFullYear()) * 12 +
        (end.getMonth() - start.getMonth());
      totalMonths += Math.max(0, months);
    }
  });

  return totalMonths / 12;
}

function extractJobTitle(jdLower: string): string {
  // Try to extract job title from first few lines
  const lines = jdLower.split("\n").slice(0, 5);
  const titleLine = lines.find(
    (l) =>
      l.includes("engineer") ||
      l.includes("developer") ||
      l.includes("analyst") ||
      l.includes("manager") ||
      l.includes("designer") ||
      l.includes("scientist") ||
      l.includes("consultant")
  );
  return titleLine?.trim() || "";
}

function titleSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const aWords = new Set(a.split(/\s+/));
  const bWords = new Set(b.split(/\s+/));
  const intersection = [...aWords].filter((w) => bWords.has(w));
  const union = new Set([...aWords, ...bWords]);
  return intersection.length / union.size;
}

function buildResumeText(resume: StructuredResume): string {
  const parts: string[] = [];

  if (resume.summary) parts.push(resume.summary);
  if (resume.skills) parts.push(resume.skills.join(" "));
  if (resume.experience) {
    resume.experience.forEach((e) => {
      parts.push(`${e.title || ""} ${e.company || ""}`);
      e.bullets?.forEach((b) => parts.push(b));
    });
  }
  if (resume.education) {
    resume.education.forEach((e) => {
      parts.push(`${e.degree || ""} ${e.field || ""} ${e.institution || ""}`);
    });
  }
  if (resume.certifications) parts.push(resume.certifications.join(" "));
  if (resume.projects) {
    resume.projects.forEach((p) => {
      parts.push(`${p.name || ""} ${p.description || ""}`);
      p.technologies?.forEach((t) => parts.push(t));
    });
  }

  return parts.join(" ");
}
