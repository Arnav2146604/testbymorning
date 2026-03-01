export interface ParsedResume {
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
  website: string | null;
  summary: string | null;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: SkillsSection;
  certifications: string[];
  projects: ProjectEntry[];
}

export interface ExperienceEntry {
  title: string;
  company: string;
  location: string | null;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
  gpa: string | null;
}

export interface SkillsSection {
  technical: string[];
  soft: string[];
  tools: string[];
  languages: string[];
}

export interface ProjectEntry {
  name: string;
  description: string;
  technologies: string[];
}

/**
 * StructuredResume — the canonical format used across the platform
 * for matching, tailoring, PDF generation, and storage.
 */
export interface StructuredResume {
  contact?: {
    name?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    portfolio?: string;
    github?: string;
  };
  summary?: string;
  experience?: StructuredExperience[];
  education?: StructuredEducation[];
  skills?: string[];
  certifications?: string[];
  projects?: StructuredProject[];
}

export interface StructuredExperience {
  title?: string;
  company?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  bullets?: string[];
}

export interface StructuredEducation {
  degree?: string;
  field?: string;
  institution?: string;
  startDate?: string;
  endDate?: string;
  gpa?: string;
}

export interface StructuredProject {
  name?: string;
  description?: string;
  technologies?: string[];
  url?: string;
}
