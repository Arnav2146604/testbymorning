import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";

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
        { error: "Upgrade to Job Intelligence for analytics" },
        { status: 403 }
      );
    }

    // Overview stats
    const totalApplications = await prisma.application.count({ where: { userId: user.id } });

    const applicationsByStatus = await prisma.application.groupBy({
      by: ["status"],
      where: { userId: user.id },
      _count: true,
    });

    const statusCounts: Record<string, number> = {};
    applicationsByStatus.forEach((s) => {
      statusCounts[s.status] = s._count;
    });

    const responded = (statusCounts["VIEWED"] || 0) + (statusCounts["INTERVIEWING"] || 0) +
      (statusCounts["OFFERED"] || 0) + (statusCounts["ACCEPTED"] || 0);
    const applied = totalApplications - (statusCounts["SAVED"] || 0);
    const responseRate = applied > 0 ? Math.round((responded / applied) * 100) : 0;

    const interviewed = (statusCounts["INTERVIEWING"] || 0) + (statusCounts["OFFERED"] || 0) + (statusCounts["ACCEPTED"] || 0);
    const interviewRate = applied > 0 ? Math.round((interviewed / applied) * 100) : 0;

    // Average score improvement from tailoring
    const tailorResults = await prisma.tailoredResume.aggregate({
      where: { userId: user.id },
      _avg: { atsScoreBefore: true, atsScoreAfter: true },
    });
    const avgImprovement = Math.round(
      (tailorResults._avg.atsScoreAfter || 0) - (tailorResults._avg.atsScoreBefore || 0)
    );

    // This week's applications
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const lastWeekStart = new Date(weekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);

    const thisWeekApps = await prisma.application.count({
      where: { userId: user.id, createdAt: { gte: weekStart } },
    });
    const lastWeekApps = await prisma.application.count({
      where: { userId: user.id, createdAt: { gte: lastWeekStart, lt: weekStart } },
    });
    const weekOverWeekChange = lastWeekApps > 0
      ? Math.round(((thisWeekApps - lastWeekApps) / lastWeekApps) * 100)
      : thisWeekApps > 0 ? 100 : 0;

    // Score history (last 10 scans)
    const recentScans = await prisma.atsScan.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      take: 15,
      select: { overallScore: true, createdAt: true },
    });

    const scoreHistory = recentScans.map((s) => ({
      date: new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      score: s.overallScore,
    }));

    // Top skill gaps (from scans with JD)
    const scansWithGaps = await prisma.atsScan.findMany({
      where: { userId: user.id, jobDescriptionText: { not: null } },
      select: { gaps: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const gapFrequency: Record<string, number> = {};
    for (const scan of scansWithGaps) {
      const gaps = scan.gaps as any[];
      if (Array.isArray(gaps)) {
        for (const gap of gaps) {
          if (gap.category === "keyword" && gap.issue) {
            const skill = gap.issue.replace(/^Missing keyword: /i, "").trim();
            gapFrequency[skill] = (gapFrequency[skill] || 0) + 1;
          }
        }
      }
    }

    const topSkillGaps = Object.entries(gapFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([skill, frequency]) => ({ skill, frequency }));

    return NextResponse.json({
      overview: {
        totalApplications,
        responseRate,
        interviewRate,
        avgScoreImprovement: avgImprovement,
        applicationsThisWeek: thisWeekApps,
        weekOverWeekChange,
      },
      scoreHistory,
      applicationsByStatus: statusCounts,
      topSkillGaps,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
