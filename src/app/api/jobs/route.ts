import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";

// In production, this would query job aggregation sources (Google Jobs API, company RSS, etc.)
// For now, we return saved jobs and a placeholder for feed integration
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (user.tier !== "INTELLIGENCE") {
      return NextResponse.json(
        { error: "Upgrade to Job Intelligence for the curated job feed" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const location = searchParams.get("location") || "";

    // Fetch saved jobs from database
    const savedJobs = await prisma.savedJob.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    // In production: query external job APIs here and merge with saved jobs
    // For now, return saved jobs formatted as job listings
    const jobs = savedJobs.map((j) => ({
      id: j.id,
      title: j.title,
      company: j.company,
      location: j.location || "Remote",
      type: j.jobType || "Full-time",
      salary: j.salary || undefined,
      postedAt: getRelativeTime(j.postedDate || j.createdAt),
      matchScore: j.matchScore || 0,
      url: j.url,
      skills: (j.skills as string[]) || [],
      saved: true,
    }));

    return NextResponse.json({ jobs });
  } catch (error) {
    console.error("Fetch jobs error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function getRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w ago`;
}
