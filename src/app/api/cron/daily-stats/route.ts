import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Vercel Cron: runs daily at 6 AM IST
// Computes and stores daily platform metrics

export async function GET(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    // Compute daily metrics
    const [
      newUsers,
      totalUsers,
      scansCount,
      tailoredCount,
      applicationsCount,
      activeSubscriptions,
      smartSubs,
      intelligenceSubs,
    ] = await Promise.all([
      prisma.user.count({
        where: { createdAt: { gte: yesterday, lt: todayStart } },
      }),
      prisma.user.count(),
      prisma.atsScan.count({
        where: { createdAt: { gte: yesterday, lt: todayStart } },
      }),
      prisma.tailoredResume.count({
        where: { createdAt: { gte: yesterday, lt: todayStart } },
      }),
      prisma.application.count({
        where: { createdAt: { gte: yesterday, lt: todayStart } },
      }),
      prisma.user.count({
        where: { subscriptionStatus: "ACTIVE", tier: { not: "FREE" } },
      }),
      prisma.user.count({
        where: { subscriptionStatus: "ACTIVE", tier: "SMART" },
      }),
      prisma.user.count({
        where: { subscriptionStatus: "ACTIVE", tier: "INTELLIGENCE" },
      }),
    ]);

    const mrr = smartSubs * 499 + intelligenceSubs * 1499;

    // Store in analytics (using analyticsEvent as a general log)
    await prisma.analyticsEvent.create({
      data: {
        userId: null,
        event: "DAILY_STATS",
        data: {
          date: yesterday.toISOString().split("T")[0],
          newUsers,
          totalUsers,
          scansCount,
          tailoredCount,
          applicationsCount,
          activeSubscriptions,
          mrr,
          smartSubs,
          intelligenceSubs,
        },
      },
    });

    console.log(`Daily stats computed for ${yesterday.toISOString().split("T")[0]}:`, {
      newUsers,
      totalUsers,
      scansCount,
      tailoredCount,
      mrr,
    });

    return NextResponse.json({
      success: true,
      date: yesterday.toISOString().split("T")[0],
      metrics: {
        newUsers,
        totalUsers,
        scansCount,
        tailoredCount,
        applicationsCount,
        activeSubscriptions,
        mrr,
      },
    });
  } catch (error) {
    console.error("Daily stats cron error:", error);
    return NextResponse.json(
      { error: "Cron job failed" },
      { status: 500 }
    );
  }
}
