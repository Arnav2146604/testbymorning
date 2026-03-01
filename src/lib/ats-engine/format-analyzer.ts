import type { AnalysisInput, FormatAnalysis } from "./types";

const STANDARD_SECTIONS = [
  "summary",
  "objective",
  "experience",
  "work",
  "education",
  "skills",
  "technical",
];

const DATE_PATTERNS = [
  /\b\d{2}\/\d{4}\b/g,
  /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}\b/gi,
  /\b\d{4}\s*[-–]\s*(?:\d{4}|present|current)\b/gi,
];

export function analyzeFormat(input: AnalysisInput | string): FormatAnalysis {
  const rawText = typeof input === "string" ? input : input.rawText;
  const issues: string[] = [];
  let score = 0;

  // Page count estimation (assuming ~3000 chars per page)
  const charCount = rawText.length;
  const estimatedPages = Math.max(1, Math.round(charCount / 3000));
  if (charCount < 500) {
    issues.push("Resume appears too short. Add more detail to your experience and skills.");
  } else if (estimatedPages >= 1 && estimatedPages <= 2) {
    score += 10;
  } else if (estimatedPages > 3) {
    issues.push(`Resume appears to be ${estimatedPages} pages. Aim for 1-2 pages.`);
  }

  // Standard sections check
  const textLower = rawText.toLowerCase();
  const foundSections = STANDARD_SECTIONS.filter((s) => textLower.includes(s));
  const hasStandardSections = foundSections.length >= 3;
  if (hasStandardSections) {
    score += 10;
  } else {
    issues.push("Missing standard sections. Include Summary, Experience, Education, and Skills.");
  }

  // Table/column detection
  const hasTables = /[\t]{2,}/.test(rawText) || /\|.*\|.*\|/.test(rawText);
  if (!hasTables) {
    score += 10;
  } else {
    issues.push("Tables or columns detected. Most ATS systems struggle to parse these.");
  }

  // Image/graphics detection (heuristic for parsed text)
  const hasImages =
    /\[image\]/i.test(rawText) ||
    /\.(png|jpg|jpeg|gif|svg)/i.test(rawText);
  if (!hasImages) {
    score += 10;
  } else {
    issues.push("Images or graphics detected. Remove them for better ATS compatibility.");
  }

  // Header/footer issues
  const lines = rawText.split("\n").filter((l) => l.trim());
  const hasHeaderFooterIssues = lines.length > 0 && lines[0].length > 200;
  if (!hasHeaderFooterIssues) {
    score += 5;
  } else {
    issues.push("Critical information may be in headers/footers that ATS systems skip.");
  }

  // Consistent date formatting
  let dateFormatsFound = 0;
  for (const pattern of DATE_PATTERNS) {
    if (pattern.test(rawText)) dateFormatsFound++;
  }
  const hasConsistentDates = dateFormatsFound <= 2;
  if (dateFormatsFound > 0 && hasConsistentDates) {
    score += 10;
  } else if (dateFormatsFound > 2) {
    issues.push("Inconsistent date formats. Use one format consistently (e.g., MMM YYYY).");
  }

  // Contact info
  const hasEmail = /[\w.-]+@[\w.-]+\.\w+/.test(rawText);
  const hasPhone = /[\+]?[\d\s()-]{10,}/.test(rawText);
  const hasContactInfo = hasEmail && hasPhone;
  if (hasContactInfo) {
    score += 10;
  } else {
    if (!hasEmail) issues.push("Email address not found. Add a professional email.");
    if (!hasPhone) issues.push("Phone number not found. Add a contact number.");
  }

  // Excessive formatting detection (lots of special characters)
  const specialCharRatio =
    (rawText.replace(/[a-zA-Z0-9\s.,;:!?()-]/g, "").length) / rawText.length;
  if (specialCharRatio < 0.05) {
    score += 5;
  } else {
    issues.push("Excessive formatting or special characters detected.");
  }

  // Normalize score to 0-100
  score = Math.min(100, Math.round((score / 70) * 100));

  const strengths: string[] = [];
  if (hasContactInfo) strengths.push("Contact information is complete with email and phone.");
  if (hasStandardSections) strengths.push("Standard resume sections are present.");
  if (hasConsistentDates) strengths.push("Date formatting is consistent throughout.");
  if (!hasTables && !hasImages) strengths.push("No tables or images detected — ATS-friendly format.");

  return {
    score,
    pageCount: estimatedPages,
    hasStandardSections,
    hasTables,
    hasImages,
    hasHeaderFooterIssues,
    hasConsistentDates,
    hasContactInfo,
    issues,
    gaps: issues,
    strengths,
  };
}
