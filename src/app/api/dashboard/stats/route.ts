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
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const [totalScans, tailoredResumes, activeApplications, recentScans, avgScore] =
      await Promise.all([
        prisma.atsScan.count({ where: { userId: user.id } }),
        prisma.tailoredResume.count({ where: { userId: user.id } }),
        prisma.application.count({
          where: {
            userId: user.id,
            status: { in: ["APPLYING", "APPLIED", "VIEWED", "INTERVIEWING"] },
          },
        }),
        prisma.atsScan.findMany({
          where: { userId: user.id },
          include: { resume: { select: { fileName: true } } },
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
        prisma.atsScan.aggregate({
          where: { userId: user.id },
          _avg: { overallScore: true },
        }),
      ]);

    return NextResponse.json({
      totalScans,
      averageScore: Math.round(avgScore._avg.overallScore || 0),
      tailoredResumes,
      activeApplications,
      recentScans: recentScans.map((s) => ({
        id: s.id,
        fileName: s.resume.fileName,
        overallScore: s.overallScore,
        createdAt: s.createdAt,
      })),
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
