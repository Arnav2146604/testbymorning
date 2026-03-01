import { describe, it, expect } from "vitest";
import { calculateMatchScore } from "@/lib/matching";
import type { StructuredResume } from "@/types/resume";

const sampleResume: StructuredResume = {
  contact: {
    name: "Priya Sharma",
    email: "priya@email.com",
    phone: "+91-9876543210",
    location: "Bangalore, India",
  },
  summary:
    "Senior Software Engineer with 5+ years building scalable web applications using React, Node.js, and AWS.",
  experience: [
    {
      title: "Senior Software Engineer",
      company: "TechCorp",
      location: "Bangalore",
      startDate: "2022-01",
      endDate: "",
      bullets: [
        "Led development of React dashboard serving 50K+ daily users",
        "Architected microservices migration reducing response time by 60%",
        "Implemented CI/CD pipeline with GitHub Actions",
      ],
    },
    {
      title: "Software Engineer",
      company: "Infosys",
      location: "Pune",
      startDate: "2019-06",
      endDate: "2021-12",
      bullets: [
        "Built REST APIs using Node.js serving 10M+ requests/day",
        "Designed PostgreSQL schema for e-commerce platform",
      ],
    },
  ],
  education: [
    {
      degree: "B.Tech",
      field: "Computer Science",
      institution: "VIT University",
      startDate: "2015",
      endDate: "2019",
      gpa: "8.7/10",
    },
  ],
  skills: [
    "JavaScript", "TypeScript", "React", "Node.js", "Python",
    "PostgreSQL", "MongoDB", "AWS", "Docker", "Kubernetes",
    "Git", "CI/CD", "REST APIs",
  ],
  certifications: [
    "AWS Certified Solutions Architect",
    "MongoDB Certified Developer",
  ],
  projects: [],
};

const frontendJD = `
Senior Frontend Engineer
5+ years experience with React and TypeScript required.
Experience with Redux, GraphQL, AWS (Lambda, S3, CloudFront).
Docker and Kubernetes knowledge needed.
CI/CD pipeline experience. Terraform for IaC.
`;

const pythonJD = `
Machine Learning Engineer
3+ years with Python, TensorFlow, PyTorch required.
Experience with NLP, computer vision, deep learning.
Knowledge of Spark, Hadoop, and big data processing.
PhD in Computer Science or related field preferred.
`;

describe("Match Scoring", () => {
  it("should return a score between 0 and 100", () => {
    const result = calculateMatchScore(sampleResume, frontendJD);
    expect(result.matchScore).toBeGreaterThanOrEqual(0);
    expect(result.matchScore).toBeLessThanOrEqual(100);
  });

  it("should score higher for matching JD than mismatched one", () => {
    const frontendResult = calculateMatchScore(sampleResume, frontendJD);
    const mlResult = calculateMatchScore(sampleResume, pythonJD);
    expect(frontendResult.matchScore).toBeGreaterThan(mlResult.matchScore);
  });

  it("should identify matched skills correctly", () => {
    const result = calculateMatchScore(sampleResume, frontendJD);
    expect(result.matchedSkills).toContain("react");
    expect(result.matchedSkills).toContain("typescript");
  });

  it("should identify missing skills correctly", () => {
    const result = calculateMatchScore(sampleResume, frontendJD);
    // Terraform is in JD but not in resume
    const hasTerraformMissing = result.missingSkills.some(
      (s) => s.toLowerCase().includes("terraform")
    );
    expect(hasTerraformMissing).toBe(true);
  });

  it("should include breakdown scores", () => {
    const result = calculateMatchScore(sampleResume, frontendJD);
    expect(result.breakdown).toBeDefined();
    expect(result.breakdown.skillMatch).toBeGreaterThanOrEqual(0);
    expect(result.breakdown.experienceMatch).toBeGreaterThanOrEqual(0);
    expect(result.breakdown.educationMatch).toBeGreaterThanOrEqual(0);
    expect(result.breakdown.keywordMatch).toBeGreaterThanOrEqual(0);
  });

  it("should generate suggestions", () => {
    const result = calculateMatchScore(sampleResume, frontendJD);
    expect(result.suggestions.length).toBeGreaterThan(0);
  });

  it("should handle empty resume gracefully", () => {
    const emptyResume: StructuredResume = {
      contact: { name: "Test", email: "test@test.com" },
      experience: [],
      education: [],
      skills: [],
    };
    const result = calculateMatchScore(emptyResume, frontendJD);
    expect(result.matchScore).toBeGreaterThanOrEqual(0);
    expect(result.matchScore).toBeLessThan(30);
  });

  it("should handle short JD gracefully", () => {
    const result = calculateMatchScore(sampleResume, "Software engineer needed");
    expect(result.matchScore).toBeGreaterThanOrEqual(0);
    expect(result.matchScore).toBeLessThanOrEqual(100);
  });

  it("should recognize skill aliases", () => {
    const jsResume: StructuredResume = {
      ...sampleResume,
      skills: ["js", "nodejs", "ts"],
    };
    const jsJD = "Looking for JavaScript and TypeScript developer with Node.js experience";
    const result = calculateMatchScore(jsResume, jsJD);
    // Should match js→javascript, ts→typescript, nodejs→node
    expect(result.matchedSkills.length).toBeGreaterThan(0);
  });
});
