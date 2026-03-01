import { describe, it, expect } from "vitest";
import { analyzeFormat } from "@/lib/ats-engine/format-analyzer";
import { analyzeKeywords } from "@/lib/ats-engine/keyword-analyzer";
import { analyzeImpact } from "@/lib/ats-engine/impact-analyzer";
import { analyzeSections } from "@/lib/ats-engine/section-analyzer";
import { analyzeReadability } from "@/lib/ats-engine/readability-analyzer";

const sampleResumeText = `
PRIYA SHARMA
priya@email.com | +91-9876543210 | Bangalore, India | linkedin.com/in/priya

PROFESSIONAL SUMMARY
Senior Software Engineer with 5+ years of experience building scalable web applications. 
Led development of customer dashboard serving 50,000+ daily active users at TechCorp.

EXPERIENCE

Senior Software Engineer | TechCorp | Jan 2022 - Present
• Led development of React dashboard, increasing user engagement by 40%
• Architected microservices migration, reducing API response time by 60%
• Mentored 3 junior developers through code reviews and pair programming
• Implemented CI/CD pipeline reducing deployment time from 2 hours to 15 minutes

Software Engineer | Infosys | Jun 2019 - Dec 2021
• Built REST APIs using Node.js and Express serving 10M+ requests per day
• Designed PostgreSQL schema for e-commerce platform handling ₹50Cr annual transactions
• Reduced page load time by 45% through code splitting and lazy loading

EDUCATION
B.Tech in Computer Science | VIT University | 2015 - 2019 | GPA: 8.7/10

SKILLS
JavaScript, TypeScript, React, Node.js, Python, PostgreSQL, MongoDB, AWS, Docker, Kubernetes, Git, CI/CD

CERTIFICATIONS
• AWS Certified Solutions Architect – Associate
• MongoDB Certified Developer
`;

const sampleJD = `
We are looking for a Senior Frontend Engineer to join our team.

Requirements:
- 5+ years of experience with React and TypeScript
- Strong understanding of state management (Redux, Zustand)
- Experience with REST APIs and GraphQL
- Proficiency in AWS services (Lambda, S3, CloudFront)
- Experience with Docker and Kubernetes
- Knowledge of CI/CD pipelines
- Experience with Terraform for infrastructure as code
- Strong communication skills

Nice to have:
- Experience with Next.js
- Familiarity with design systems
- Open source contributions
`;

describe("Format Analyzer", () => {
  it("should score a well-formatted resume positively", () => {
    const result = analyzeFormat(sampleResumeText);
    expect(result.score).toBeGreaterThan(60);
    expect(result.score).toBeLessThanOrEqual(100);
  });

  it("should return gaps for poorly formatted resume", () => {
    const poorResume = "just some random text with no structure at all no sections no formatting";
    const result = analyzeFormat(poorResume);
    expect(result.score).toBeLessThan(60);
    expect(result.gaps.length).toBeGreaterThan(0);
  });

  it("should detect contact information presence", () => {
    const result = analyzeFormat(sampleResumeText);
    const hasContactStrength = result.strengths.some(
      (s) => s.toLowerCase().includes("contact") || s.toLowerCase().includes("email")
    );
    expect(hasContactStrength || result.score > 70).toBe(true);
  });
});

describe("Keyword Analyzer", () => {
  it("should find matching keywords between resume and JD", () => {
    const result = analyzeKeywords(sampleResumeText, sampleJD);
    expect(result.score).toBeGreaterThan(40);
  });

  it("should identify missing keywords", () => {
    const result = analyzeKeywords(sampleResumeText, sampleJD);
    const missingKeywordGaps = result.gaps.filter((g) =>
      g.message.toLowerCase().includes("missing")
    );
    // Should detect Terraform, Redux, GraphQL as missing
    expect(missingKeywordGaps.length).toBeGreaterThan(0);
  });

  it("should score higher when more keywords match", () => {
    const perfectMatch = sampleResumeText + " Redux Zustand GraphQL Terraform Next.js";
    const resultPerfect = analyzeKeywords(perfectMatch, sampleJD);
    const resultNormal = analyzeKeywords(sampleResumeText, sampleJD);
    expect(resultPerfect.score).toBeGreaterThanOrEqual(resultNormal.score);
  });

  it("should handle empty JD gracefully", () => {
    const result = analyzeKeywords(sampleResumeText, "");
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});

describe("Impact Analyzer", () => {
  it("should score resume with quantified achievements highly", () => {
    const result = analyzeImpact(sampleResumeText);
    expect(result.score).toBeGreaterThan(60);
  });

  it("should detect action verbs", () => {
    const result = analyzeImpact(sampleResumeText);
    const hasActionVerbStrength = result.strengths.some(
      (s) => s.toLowerCase().includes("action") || s.toLowerCase().includes("verb")
    );
    expect(hasActionVerbStrength || result.score > 65).toBe(true);
  });

  it("should score poorly for resume without metrics", () => {
    const weakResume = `
      Worked on projects. Did testing. Helped with deployments. 
      Participated in meetings. Assisted with documentation.
    `;
    const result = analyzeImpact(weakResume);
    expect(result.score).toBeLessThan(60);
  });
});

describe("Section Analyzer", () => {
  it("should detect all major sections", () => {
    const result = analyzeSections(sampleResumeText);
    expect(result.score).toBeGreaterThan(70);
  });

  it("should flag missing sections", () => {
    const minimal = "Name: John\nSkills: Python, Java\n";
    const result = analyzeSections(minimal);
    expect(result.gaps.length).toBeGreaterThan(0);
  });
});

describe("Readability Analyzer", () => {
  it("should score readable resume well", () => {
    const result = analyzeReadability(sampleResumeText);
    expect(result.score).toBeGreaterThan(50);
  });

  it("should penalize overly long bullets", () => {
    const longBullet = "• " + "word ".repeat(100);
    const result = analyzeReadability(longBullet);
    expect(result.gaps.some((g) => g.message.toLowerCase().includes("long") || g.message.toLowerCase().includes("length"))).toBe(true);
  });
});
