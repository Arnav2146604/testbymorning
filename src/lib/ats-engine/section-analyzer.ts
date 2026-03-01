import type { AnalysisInput, SectionAnalysis } from "./types";
import type { ParsedResume } from "@/types/resume";

interface SectionCheck {
  name: string;
  required: boolean;
  check: (data: ParsedResume) => boolean;
  feedback: (data: ParsedResume) => { score: number; feedback: string; suggestions: string[] };
}

const SECTIONS: SectionCheck[] = [
  {
    name: "contact",
    required: true,
    check: (d) => !!(d.email && d.phone),
    feedback: (d) => {
      const missing: string[] = [];
      if (!d.name) missing.push("name");
      if (!d.email) missing.push("email");
      if (!d.phone) missing.push("phone");
      if (!d.location) missing.push("location");
      if (!d.linkedin) missing.push("LinkedIn URL");
      const score = Math.max(0, 100 - missing.length * 20);
      return {
        score,
        feedback: missing.length === 0 ? "Complete contact information." : `Missing: ${missing.join(", ")}`,
        suggestions: missing.map((m) => `Add your ${m} to the contact section.`),
      };
    },
  },
  {
    name: "summary",
    required: true,
    check: (d) => !!d.summary && d.summary.length > 30,
    feedback: (d) => {
      if (!d.summary) return { score: 0, feedback: "No professional summary found.", suggestions: ["Add a 2-4 sentence professional summary at the top of your resume."] };
      const wordCount = d.summary.split(/\s+/).length;
      if (wordCount < 15) return { score: 40, feedback: "Summary is too short.", suggestions: ["Expand your summary to 2-4 sentences highlighting your key qualifications."] };
      if (wordCount > 80) return { score: 60, feedback: "Summary is too long.", suggestions: ["Condense your summary to 2-4 impactful sentences."] };
      return { score: 90, feedback: "Good professional summary.", suggestions: [] };
    },
  },
  {
    name: "experience",
    required: true,
    check: (d) => d.experience.length >= 1,
    feedback: (d) => {
      if (d.experience.length === 0) return { score: 0, feedback: "No work experience found.", suggestions: ["Add your work experience with bullet points."] };
      const suggestions: string[] = [];
      let totalBullets = 0;
      for (const exp of d.experience) {
        totalBullets += exp.bullets.length;
        if (exp.bullets.length < 2) suggestions.push(`Add more bullet points for ${exp.title} at ${exp.company}.`);
      }
      const avgBullets = totalBullets / d.experience.length;
      const score = Math.min(100, Math.round(avgBullets * 15 + d.experience.length * 10));
      return {
        score,
        feedback: `${d.experience.length} positions with ${totalBullets} total bullet points.`,
        suggestions,
      };
    },
  },
  {
    name: "education",
    required: true,
    check: (d) => d.education.length >= 1,
    feedback: (d) => {
      if (d.education.length === 0) return { score: 0, feedback: "No education section found.", suggestions: ["Add your educational background."] };
      const suggestions: string[] = [];
      for (const edu of d.education) {
        if (!edu.year) suggestions.push(`Add graduation year for ${edu.institution}.`);
      }
      return { score: d.education.length > 0 ? 85 : 0, feedback: `${d.education.length} education entries.`, suggestions };
    },
  },
  {
    name: "skills",
    required: true,
    check: (d) => d.skills.technical.length > 0 || d.skills.tools.length > 0,
    feedback: (d) => {
      const totalSkills = d.skills.technical.length + d.skills.soft.length + d.skills.tools.length;
      if (totalSkills === 0) return { score: 0, feedback: "No skills section found.", suggestions: ["Add a skills section with both technical and soft skills."] };
      const suggestions: string[] = [];
      if (d.skills.technical.length === 0) suggestions.push("Add technical/hard skills.");
      if (d.skills.soft.length === 0) suggestions.push("Add soft skills.");
      const score = Math.min(100, totalSkills * 5 + 20);
      return { score, feedback: `${totalSkills} skills listed.`, suggestions };
    },
  },
  {
    name: "certifications",
    required: false,
    check: (d) => d.certifications.length > 0,
    feedback: (d) => ({
      score: d.certifications.length > 0 ? 100 : 0,
      feedback: d.certifications.length > 0 ? `${d.certifications.length} certifications listed.` : "No certifications. Consider adding relevant ones.",
      suggestions: d.certifications.length === 0 ? ["Industry certifications can significantly boost your profile."] : [],
    }),
  },
  {
    name: "projects",
    required: false,
    check: (d) => d.projects.length > 0,
    feedback: (d) => ({
      score: d.projects.length > 0 ? 100 : 0,
      feedback: d.projects.length > 0 ? `${d.projects.length} projects listed.` : "No projects section.",
      suggestions: d.projects.length === 0 ? ["Adding relevant projects can demonstrate hands-on experience."] : [],
    }),
  },
];

function parseBasic(text: string): import("@/types/resume").ParsedResume {
  const emailMatch = text.match(/[\w.+-]+@[\w.-]+\.\w+/);
  const phoneMatch = text.match(/[+]?[\d\s().-]{10,}/);
  const linkedinMatch = text.match(/linkedin\.com\/in\/[\w-]+/i);
  const lines = text.split("\n");
  const firstLine = lines.find((l) => l.trim().length > 0)?.trim() || "";

  const hasExperience = /\b(?:EXPERIENCE|WORK\s+HISTORY|EMPLOYMENT)\b/i.test(text);
  const hasEducation = /\b(?:EDUCATION|UNIVERSITY|COLLEGE|B\.?TECH|M\.?TECH|BACHELOR|MASTER|DEGREE)\b/i.test(text);
  const hasSkills = /\b(?:SKILLS|TECHNICAL\s+SKILLS|COMPETENCIES)\b/i.test(text);
  const hasCerts = /\b(?:CERTIFICATION|CERTIFICATE|CERTIFIED)\b/i.test(text);
  const hasProjects = /\bPROJECTS?\b/i.test(text);

  // Extract summary text
  const summaryMatch = text.match(/(?:SUMMARY|OBJECTIVE|PROFILE)[^\n]*\n([\s\S]+?)(?=\n\s*\n|\n[A-Z]{3,}|$)/i);
  const summary = summaryMatch ? summaryMatch[1].trim() : null;

  // Extract skills list from the skills section
  const skillsMatch = text.match(/(?:SKILLS|TECHNICAL\s+SKILLS|COMPETENCIES)[^\n]*\n([\s\S]+?)(?=\n\s*\n|\n[A-Z]{3,}|$)/i);
  const technical: string[] = [];
  if (skillsMatch) {
    const skillLine = skillsMatch[1].replace(/[\n\r]/g, ", ");
    const extracted = skillLine.split(/[,;]+/).map((s) => s.trim()).filter((s) => s.length > 1 && s.length < 30);
    technical.push(...extracted.slice(0, 20));
  } else if (hasSkills) {
    technical.push("skill");
  }

  const bullets: string[] = [];
  for (const line of lines) {
    const t = line.trim();
    if (/^[•\-\*▪◦●]/.test(t)) bullets.push(t.replace(/^[•\-\*▪◦●]\s*/, ""));
  }

  return {
    name: firstLine,
    email: emailMatch ? emailMatch[0] : "",
    phone: phoneMatch ? phoneMatch[0].trim() : null,
    location: null,
    linkedin: linkedinMatch ? linkedinMatch[0] : null,
    website: null,
    summary,
    experience: hasExperience ? [{ title: "", company: "", location: null, startDate: "", endDate: "", bullets }] : [],
    education: hasEducation ? [{ degree: "", institution: "", year: "", gpa: null }] : [],
    skills: { technical, soft: [], tools: [], languages: [] },
    certifications: hasCerts ? ["cert"] : [],
    projects: hasProjects ? [{ name: "", description: "", technologies: [] }] : [],
  };
}

export function analyzeSections(input: AnalysisInput | string): SectionAnalysis {
  const parsedData = typeof input === "string" ? parseBasic(input) : input.parsedData;

  const present: string[] = [];
  const missing: string[] = [];
  const bonus: string[] = [];
  const feedback: Record<string, { score: number; feedback: string; suggestions: string[] }> = {};

  let requiredScore = 0;
  let requiredCount = 0;
  let bonusScore = 0;
  let bonusCount = 0;

  for (const section of SECTIONS) {
    const isPresent = section.check(parsedData);
    const sectionFeedback = section.feedback(parsedData);
    feedback[section.name] = sectionFeedback;

    if (isPresent) {
      present.push(section.name);
      if (!section.required) {
        bonus.push(section.name);
        bonusScore += sectionFeedback.score;
        bonusCount++;
      }
    } else if (section.required) {
      missing.push(section.name);
    }

    if (section.required) {
      requiredScore += sectionFeedback.score;
      requiredCount++;
    }
  }

  const baseScore = requiredCount > 0 ? requiredScore / requiredCount : 0;
  const bonusAdd = bonusCount > 0 ? (bonusScore / bonusCount) * 0.15 : 0;
  const score = Math.min(100, Math.round(baseScore * 0.85 + bonusAdd));

  return { score, present, missing, bonus, feedback, gaps: missing };
}
