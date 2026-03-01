export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string | null;
  salary: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  currency: string;
  type: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE" | null;
  remote: "ONSITE" | "REMOTE" | "HYBRID" | null;
  description: string;
  url: string;
  source: string;
  postedAt: string | null;
  matchScore: number | null;
  matchAnalysis: MatchAnalysis | null;
}

export interface MatchAnalysis {
  matchedSkills: string[];
  missingSkills: string[];
  pros: string[];
  cons: string[];
  recommendation: string;
}

export interface ApplicationData {
  id: string;
  status: ApplicationStatusType;
  savedJob: JobListing;
  appliedAt: string | null;
  responseAt: string | null;
  resumeVersion: string | null;
  coverLetterUsed: boolean;
  notes: string | null;
  events: ApplicationEventData[];
  createdAt: string;
}

export type ApplicationStatusType =
  | "SAVED"
  | "APPLYING"
  | "APPLIED"
  | "VIEWED"
  | "INTERVIEWING"
  | "OFFERED"
  | "REJECTED"
  | "WITHDRAWN"
  | "ACCEPTED";

export interface ApplicationEventData {
  id: string;
  type: string;
  description: string;
  metadata: any;
  createdAt: string;
}
