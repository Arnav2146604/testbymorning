import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create test users
  const password = await bcrypt.hash("test1234", 12);

  const freeUser = await prisma.user.upsert({
    where: { email: "free@test.com" },
    update: {},
    create: {
      name: "Rahul Kumar",
      email: "free@test.com",
      hashedPassword: password,
      tier: "FREE",
    },
  });

  const smartUser = await prisma.user.upsert({
    where: { email: "smart@test.com" },
    update: {},
    create: {
      name: "Priya Sharma",
      email: "smart@test.com",
      hashedPassword: password,
      tier: "SMART",
      subscriptionStatus: "ACTIVE",
      subscriptionStart: new Date(),
    },
  });

  const intelUser = await prisma.user.upsert({
    where: { email: "intel@test.com" },
    update: {},
    create: {
      name: "Amit Patel",
      email: "intel@test.com",
      hashedPassword: password,
      tier: "INTELLIGENCE",
      subscriptionStatus: "ACTIVE",
      subscriptionStart: new Date(),
    },
  });

  // Create sample resumes for smart user
  const resume = await prisma.resume.create({
    data: {
      userId: smartUser.id,
      fileName: "priya-resume.pdf",
      fileType: "application/pdf",
      fileSize: 245000,
      fileUrl: "resumes/sample-resume.pdf",
      rawText: "Priya Sharma - Senior Software Engineer - priya@example.com - +91-9876543210 - Bangalore, India",
      parsedData: {
        contact: {
          name: "Priya Sharma",
          email: "priya@example.com",
          phone: "+91-9876543210",
          location: "Bangalore, India",
          linkedin: "linkedin.com/in/priya-sharma",
        },
        summary:
          "Senior Software Engineer with 5+ years building scalable web applications using React, Node.js, and AWS. Led a team of 6 at a Series B startup, shipping features that grew MAU by 40%.",
        experience: [
          {
            title: "Senior Software Engineer",
            company: "TechStartup Inc",
            location: "Bangalore",
            startDate: "2022-01",
            endDate: "",
            bullets: [
              "Led development of customer-facing dashboard using React and TypeScript, serving 50K+ daily users",
              "Architected microservices migration reducing API response time by 60%",
              "Mentored 3 junior developers through code reviews and pair programming sessions",
              "Implemented CI/CD pipeline with GitHub Actions reducing deployment time from 2 hours to 15 minutes",
            ],
          },
          {
            title: "Software Engineer",
            company: "Infosys",
            location: "Pune",
            startDate: "2019-06",
            endDate: "2021-12",
            bullets: [
              "Built REST APIs using Node.js and Express serving 10M+ requests/day",
              "Designed PostgreSQL schema for e-commerce platform handling ₹50Cr annual transactions",
              "Reduced page load time by 45% through code splitting and lazy loading optimizations",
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
          "Git", "CI/CD", "REST APIs", "GraphQL", "Redis",
        ],
        certifications: [
          "AWS Certified Solutions Architect – Associate",
          "MongoDB Certified Developer",
        ],
        projects: [
          {
            name: "Open Source CLI Tool",
            description: "Built a CLI tool for generating boilerplate code, 500+ GitHub stars",
            technologies: ["Node.js", "TypeScript", "Commander.js"],
            url: "github.com/priya/cli-tool",
          },
        ],
      },
    },
  });

  // Create sample ATS scans
  const scores = [72, 68, 81, 77, 85, 79, 91, 74, 88, 83];
  for (let i = 0; i < scores.length; i++) {
    await prisma.atsScan.create({
      data: {
        userId: smartUser.id,
        resumeId: resume.id,
        overallScore: scores[i],
        formatScore: scores[i] + Math.floor(Math.random() * 10) - 5,
        keywordScore: scores[i] + Math.floor(Math.random() * 15) - 7,
        impactScore: scores[i] + Math.floor(Math.random() * 12) - 6,
        sectionScore: scores[i] + Math.floor(Math.random() * 8) - 4,
        readabilityScore: scores[i] + Math.floor(Math.random() * 10) - 5,
        gaps: {
          critical: [{ type: "keyword", severity: "critical", description: "Missing keyword: Terraform", suggestion: "Add Terraform to skills", scoreImpact: 5 }],
          important: [{ type: "impact", severity: "important", description: "3 bullets lack quantified results", suggestion: "Add numbers to bullets", scoreImpact: 3 }],
          minor: [],
        },
        strengths: [
          "Strong action verbs throughout",
          "Good use of metrics and numbers",
          "Clean formatting structure",
        ],
        sectionAnalysis: {},
        isATSFriendly: scores[i] >= 75,
        parsingIssues: { isCompatible: scores[i] >= 75, issues: [] },
        jobDescriptionText: i % 2 === 0 ? "Senior Frontend Engineer at Flipkart..." : null,
        createdAt: new Date(Date.now() - i * 86400000 * 2), // Every 2 days
      },
    });
  }

  // Create sample applications
  const apps: Array<{ company: string; role: string; status: "SAVED" | "APPLYING" | "APPLIED" | "VIEWED" | "INTERVIEWING" | "OFFERED" | "REJECTED" | "WITHDRAWN" | "ACCEPTED" }> = [
    { company: "Flipkart", role: "Senior SDE", status: "INTERVIEWING" },
    { company: "Amazon", role: "SDE-2", status: "APPLIED" },
    { company: "Razorpay", role: "Frontend Engineer", status: "OFFERED" },
    { company: "Swiggy", role: "Full Stack Developer", status: "SAVED" },
    { company: "Meesho", role: "Platform Engineer", status: "REJECTED" },
    { company: "PhonePe", role: "React Developer", status: "APPLIED" },
    { company: "CRED", role: "Senior Engineer", status: "INTERVIEWING" },
  ];

  for (const app of apps) {
    await prisma.application.create({
      data: {
        userId: smartUser.id,
        company: app.company,
        role: app.role,
        status: app.status,
        url: `https://careers.${app.company.toLowerCase()}.com/jobs/123`,
        source: "manual",
        appliedDate: ["APPLIED", "INTERVIEWING", "OFFERED", "REJECTED"].includes(app.status)
          ? new Date(Date.now() - Math.random() * 30 * 86400000)
          : null,
      },
    });
  }

  console.log("✅ Seeded:");
  console.log(`   - 3 users (free@test.com, smart@test.com, intel@test.com)`);
  console.log(`   - 1 resume with parsed content`);
  console.log(`   - ${scores.length} ATS scans`);
  console.log(`   - ${apps.length} applications`);
  console.log(`   Password for all: test1234`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
