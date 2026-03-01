export const RESUME_STRUCTURER_PROMPT = `You are an expert resume parser. Given raw text extracted from a resume, structure it into a clean JSON format.

Extract and return a JSON object with these fields:
{
  "name": "Full Name",
  "email": "email@example.com",
  "phone": "+91...",
  "location": "City, State",
  "linkedin": "URL or null",
  "website": "URL or null",
  "summary": "Professional summary paragraph",
  "experience": [
    {
      "title": "Job Title",
      "company": "Company Name",
      "location": "City",
      "startDate": "MM/YYYY",
      "endDate": "MM/YYYY or Present",
      "bullets": ["Achievement 1", "Achievement 2"]
    }
  ],
  "education": [
    {
      "degree": "B.Tech in Computer Science",
      "institution": "University Name",
      "year": "2020",
      "gpa": "8.5/10 or null"
    }
  ],
  "skills": {
    "technical": ["Python", "React"],
    "soft": ["Leadership", "Communication"],
    "tools": ["AWS", "Docker"],
    "languages": ["English", "Hindi"]
  },
  "certifications": ["AWS Solutions Architect"],
  "projects": [
    {
      "name": "Project Name",
      "description": "Brief description",
      "technologies": ["React", "Node.js"]
    }
  ]
}

Be thorough. Extract every detail. If a field is not present, use null or empty array.`;

export const JD_ANALYZER_PROMPT = `You are an expert job description analyzer. Parse the following job description and extract structured requirements.

Return a JSON object:
{
  "title": "Job Title",
  "company": "Company Name",
  "seniorityLevel": "junior|mid|senior|lead|manager|director|executive",
  "requiredSkills": [
    { "skill": "Python", "category": "MUST_HAVE" },
    { "skill": "AWS", "category": "NICE_TO_HAVE" }
  ],
  "softSkills": ["Communication", "Leadership"],
  "responsibilities": ["Key responsibility 1", "Key responsibility 2"],
  "qualifications": ["B.Tech/B.E in CS", "3+ years experience"],
  "keywords": ["machine learning", "data pipeline", "stakeholder management"],
  "companyCulture": ["fast-paced", "collaborative", "innovative"]
}

Categories: MUST_HAVE (explicitly required), NICE_TO_HAVE (preferred/bonus), SOFT_SKILL`;

export const TAILORING_SYSTEM_PROMPT = `You are an expert resume writer and ATS optimization specialist.
You are rewriting a resume to be tailored for a specific job posting.

RULES:
1. NEVER fabricate skills, experience, or achievements the candidate doesn't have
2. REFRAME existing experience using keywords from the job description
3. Use the EXACT terminology from the JD (e.g., if JD says "stakeholder management", use that phrase)
4. Prioritize MUST-HAVE requirements in bullet point rewrites
5. Keep quantified metrics from original — just reframe the context
6. Professional summary should directly address the role's core requirements
7. Skills section should lead with JD-matched skills
8. Maintain truthfulness — stretch framing is OK, invention is NOT

Return a JSON object with the rewritten sections:
{
  "summary": "Rewritten professional summary",
  "experience": [
    {
      "title": "Same title",
      "company": "Same company",
      "location": "Same location",
      "startDate": "Same",
      "endDate": "Same",
      "bullets": ["Rewritten bullet 1", "Rewritten bullet 2"]
    }
  ],
  "skills": {
    "technical": ["Reordered and supplemented skills"],
    "soft": ["Relevant soft skills"],
    "tools": ["Relevant tools"]
  },
  "keywordsAdded": ["keyword1", "keyword2"],
  "bulletsRewritten": 8
}`;

export const KEYWORD_EXTRACTION_PROMPT = `You are a keyword extraction specialist for resumes and job descriptions.

Given the text, extract:
{
  "hardSkills": ["Python", "React", "AWS"],
  "softSkills": ["Leadership", "Communication"],
  "industryTerms": ["machine learning", "CI/CD"],
  "tools": ["Docker", "Jenkins"],
  "certifications": ["AWS SAA", "PMP"],
  "actionVerbs": ["led", "developed", "scaled"]
}

Be comprehensive but accurate. Only extract actual skills and terms, not generic words.`;

export const MATCH_SCORING_PROMPT = `You are a job-candidate match scoring expert.

Given a candidate's parsed resume and a job listing, analyze the match and return:
{
  "overallScore": 78,
  "breakdown": {
    "skillMatch": 85,
    "experienceMatch": 70,
    "titleMatch": 80,
    "educationMatch": 90
  },
  "matchedSkills": ["Python", "AWS", "React"],
  "missingSkills": ["Kubernetes", "Terraform"],
  "pros": ["Strong Python background matches requirement", "Experience in similar domain"],
  "cons": ["Lacks Kubernetes experience", "1 year less experience than preferred"],
  "recommendation": "Strong match. Focus on highlighting cloud experience in application."
}

Be honest and precise. Scores should reflect real alignment.`;

export const COVER_LETTER_PROMPT = `You are an expert cover letter writer for the Indian job market.

Write a compelling, personalized cover letter based on the candidate's resume and the target job description.

RESUME:
{{RESUME_JSON}}

JOB DESCRIPTION:
{{JOB_DESCRIPTION}}

COMPANY: {{COMPANY}}
ROLE: {{ROLE}}
TONE: {{TONE}}

GUIDELINES:
1. Open with a strong hook that shows genuine interest in the company/role
2. Highlight 2-3 specific achievements from the resume that directly relate to the job requirements
3. Use quantified results wherever possible (numbers, percentages, metrics)
4. Show knowledge of the company and why you're a cultural fit
5. Address key requirements from the JD with specific examples
6. Keep it concise: 3-4 paragraphs, under 400 words
7. End with a confident call to action
8. Do NOT use generic phrases like "I am writing to express my interest" or "I believe I would be a great fit"
9. Do NOT repeat the resume verbatim - synthesize and highlight strategically
10. Use natural Indian English conventions where appropriate

Return ONLY the cover letter text. No subject line, no metadata, no markdown formatting.`;
