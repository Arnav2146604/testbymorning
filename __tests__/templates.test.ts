import { describe, it, expect } from "vitest";
import {
  welcomeEmail,
  scanCompleteEmail,
  subscriptionActivatedEmail,
  paymentFailedEmail,
  weeklyDigestEmail,
} from "@/lib/email/templates";
import { generateResumeHTML } from "@/lib/pdf/generator";
import type { StructuredResume } from "@/types/resume";

describe("Email Templates", () => {
  it("should generate welcome email with name", () => {
    const { subject, html } = welcomeEmail("Priya");
    expect(subject).toContain("Welcome");
    expect(html).toContain("Priya");
    expect(html).toContain("hiredbymorning");
    expect(html).toContain("Scan Your Resume");
  });

  it("should generate scan complete email with score", () => {
    const { subject, html } = scanCompleteEmail("Rahul", 85, "resume.pdf");
    expect(subject).toContain("85");
    expect(html).toContain("85/100");
    expect(html).toContain("resume.pdf");
  });

  it("should color-code scan score appropriately", () => {
    const high = scanCompleteEmail("Test", 90, "test.pdf");
    const mid = scanCompleteEmail("Test", 65, "test.pdf");
    const low = scanCompleteEmail("Test", 35, "test.pdf");

    expect(high.html).toContain("score-green");
    expect(mid.html).toContain("score-yellow");
    expect(low.html).toContain("score-red");
  });

  it("should generate subscription activated email", () => {
    const smart = subscriptionActivatedEmail("Priya", "SMART");
    expect(smart.html).toContain("Smart Tailoring");
    expect(smart.html).toContain("₹499");

    const intel = subscriptionActivatedEmail("Amit", "INTELLIGENCE");
    expect(intel.html).toContain("Job Intelligence");
    expect(intel.html).toContain("₹1,499");
  });

  it("should generate payment failed email", () => {
    const { subject, html } = paymentFailedEmail("Rahul", "SMART");
    expect(subject).toContain("Payment");
    expect(html).toContain("couldn't process");
    expect(html).toContain("Update Payment");
  });

  it("should generate weekly digest email", () => {
    const { html } = weeklyDigestEmail("Priya", {
      scansThisWeek: 5,
      avgScore: 78,
      applicationsTracked: 12,
      topGap: "Kubernetes",
    });
    expect(html).toContain("5");
    expect(html).toContain("78");
    expect(html).toContain("12");
    expect(html).toContain("Kubernetes");
  });

  it("should produce valid HTML in all templates", () => {
    const templates = [
      welcomeEmail("Test"),
      scanCompleteEmail("Test", 75, "test.pdf"),
      subscriptionActivatedEmail("Test", "SMART"),
      paymentFailedEmail("Test", "SMART"),
      weeklyDigestEmail("Test", {
        scansThisWeek: 0,
        avgScore: 0,
        applicationsTracked: 0,
        topGap: "",
      }),
    ];

    for (const { html } of templates) {
      expect(html).toContain("<!DOCTYPE html>");
      expect(html).toContain("</html>");
      expect(html).toContain("hiredbymorning");
    }
  });
});

describe("PDF Generator", () => {
  const resume: StructuredResume = {
    contact: {
      name: "Priya Sharma",
      email: "priya@email.com",
      phone: "+91-9876543210",
      location: "Bangalore",
      linkedin: "linkedin.com/in/priya",
    },
    summary: "Senior Software Engineer with 5+ years experience.",
    experience: [
      {
        title: "Senior Engineer",
        company: "TechCorp",
        startDate: "2022-01",
        endDate: "",
        bullets: [
          "Led React dashboard development for 50K+ users",
          "Reduced API response time by 60%",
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
    skills: ["React", "TypeScript", "Node.js", "AWS"],
    certifications: ["AWS Certified Solutions Architect"],
    projects: [
      {
        name: "CLI Tool",
        description: "Open source CLI tool with 500+ stars",
        technologies: ["Node.js", "TypeScript"],
      },
    ],
  };

  it("should generate valid HTML", () => {
    const html = generateResumeHTML(resume);
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Priya Sharma");
    expect(html).toContain("priya@email.com");
    expect(html).toContain("Senior Engineer");
    expect(html).toContain("TechCorp");
  });

  it("should include all sections", () => {
    const html = generateResumeHTML(resume);
    expect(html).toContain("Professional Summary");
    expect(html).toContain("Experience");
    expect(html).toContain("Education");
    expect(html).toContain("Skills");
    expect(html).toContain("Certifications");
    expect(html).toContain("Projects");
  });

  it("should escape HTML in content", () => {
    const xssResume: StructuredResume = {
      contact: { name: '<script>alert("xss")</script>', email: "test@test.com" },
      skills: ['<img onerror="alert(1)">'],
    };
    const html = generateResumeHTML(xssResume);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("onerror=");
    expect(html).toContain("&lt;script&gt;");
  });

  it("should handle missing optional fields", () => {
    const minimal: StructuredResume = {
      contact: { name: "Test User", email: "test@test.com" },
    };
    const html = generateResumeHTML(minimal);
    expect(html).toContain("Test User");
    expect(html).not.toContain("undefined");
  });
});
