import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const admin = await isAdmin();
    if (!admin.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - 7);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Parallel queries for dashboard stats
    const [
      totalUsers,
      usersToday,
      usersThisWeek,
      usersThisMonth,
      tierBreakdown,
      totalScans,
      scansToday,
      totalTailored,
      tailoredToday,
      totalApplications,
      activeSubscriptions,
      revenueData,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.user.count({ where: { createdAt: { gte: weekStart } } }),
      prisma.user.count({ where: { createdAt: { gte: monthStart } } }),
      prisma.user.groupBy({ by: ["tier"], _count: true }),
      prisma.atsScan.count(),
      prisma.atsScan.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.tailoredResume.count(),
      prisma.tailoredResume.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.application.count(),
      prisma.user.count({
        where: { subscriptionStatus: "ACTIVE", tier: { not: "FREE" } },
      }),
      // Revenue estimate: count active subs by tier
      prisma.user.groupBy({
        by: ["tier"],
        where: { subscriptionStatus: "ACTIVE", tier: { not: "FREE" } },
        _count: true,
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          name: true,
          email: true,
          tier: true,
          createdAt: true,
          subscriptionStatus: true,
          _count: { select: { atsScans: true, tailoredResumes: true } },
        },
      }),
    ]);

    // Calculate MRR
    const planPrices: Record<string, number> = { SMART: 499, INTELLIGENCE: 1499 };
    const mrr = revenueData.reduce((sum, g) => {
      return sum + (planPrices[g.tier] || 0) * g._count;
    }, 0);

    // Format tier breakdown
    const tiers = Object.fromEntries(
      tierBreakdown.map((t) => [t.tier, t._count])
    );

    return NextResponse.json({
      overview: {
        totalUsers,
        usersToday,
        usersThisWeek,
        usersThisMonth,
        totalScans,
        scansToday,
        totalTailored,
        tailoredToday,
        totalApplications,
        activeSubscriptions,
        mrr,
      },
      tiers: {
        FREE: tiers.FREE || 0,
        SMART: tiers.SMART || 0,
        INTELLIGENCE: tiers.INTELLIGENCE || 0,
      },
      recentUsers: recentUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        tier: u.tier,
        createdAt: u.createdAt,
        subscriptionStatus: u.subscriptionStatus,
        scans: u._count.atsScans,
        tailored: u._count.tailoredResumes,
      })),
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
