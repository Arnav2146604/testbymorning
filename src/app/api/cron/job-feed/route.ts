import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Vercel Cron: runs every 4 hours
// Aggregates jobs from external sources for Intelligence tier users

// In production, these would be real API integrations
const JOB_SOURCES = {
  remoteok: "https://remoteok.com/api",
  // google_jobs: requires SerpAPI or similar
  // adzuna: "https://api.adzuna.com/v1/api/jobs/in/search/1",
};

interface RawJob {
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  salary?: string;
  tags?: string[];
  source: string;
  postedAt: Date;
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const jobs: RawJob[] = [];

    // Fetch from RemoteOK (free, no API key needed)
    try {
      const remoteOkJobs = await fetchRemoteOK();
      jobs.push(...remoteOkJobs);
    } catch (e) {
      console.error("RemoteOK fetch failed:", e);
    }

    // Filter for India-relevant jobs
    const indiaJobs = jobs.filter((j) => {
      const loc = j.location.toLowerCase();
      return (
        loc.includes("india") ||
        loc.includes("remote") ||
        loc.includes("worldwide") ||
        loc.includes("anywhere") ||
        loc.includes("bangalore") ||
        loc.includes("bengaluru") ||
        loc.includes("mumbai") ||
        loc.includes("delhi") ||
        loc.includes("hyderabad") ||
        loc.includes("pune") ||
        loc.includes("chennai") ||
        loc.includes("gurgaon") ||
        loc.includes("noida") ||
        loc.includes("kolkata")
      );
    });

    // Upsert jobs into database
    let created = 0;
    let updated = 0;

    for (const job of indiaJobs.slice(0, 100)) {
      // Skip if we already have this URL
      const existing = await prisma.jobListing.findUnique({
        where: { url: job.url },
      });

      if (existing) {
        updated++;
        continue;
      }

      await prisma.jobListing.create({
        data: {
          title: job.title.substring(0, 255),
          company: job.company.substring(0, 255),
          location: job.location || "Remote",
          url: job.url,
          description: job.description?.substring(0, 10000) || null,
          source: job.source,
          salary: job.salary || null,
          tags: job.tags || [],
          postedAt: job.postedAt,
        },
      }).catch(() => { /* Ignore duplicates */ });

      created++;
    }

    console.log(`Job feed cron: ${created} new, ${updated} existing, ${indiaJobs.length} India-relevant`);

    return NextResponse.json({
      success: true,
      fetched: jobs.length,
      indiaRelevant: indiaJobs.length,
      created,
      updated,
    });
  } catch (error) {
    console.error("Job feed cron error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}

async function fetchRemoteOK(): Promise<RawJob[]> {
  const res = await fetch("https://remoteok.com/api", {
    headers: { "User-Agent": "hiredbymorning-bot/1.0" },
  });

  if (!res.ok) throw new Error(`RemoteOK API error: ${res.status}`);

  const data = await res.json();
  // First element is metadata
  const listings = Array.isArray(data) ? data.slice(1) : [];

  return listings.map((job: any) => ({
    title: job.position || job.title || "",
    company: job.company || "",
    location: job.location || "Remote",
    description: job.description || "",
    url: job.url || `https://remoteok.com/remote-jobs/${job.slug || job.id}`,
    salary: job.salary_min && job.salary_max
      ? `$${job.salary_min}-$${job.salary_max}`
      : undefined,
    tags: job.tags || [],
    source: "remoteok",
    postedAt: new Date(job.date || Date.now()),
  }));
}
