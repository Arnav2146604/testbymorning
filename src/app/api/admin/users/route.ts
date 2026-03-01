import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const admin = await isAdmin();
    if (!admin.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = req.nextUrl;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);
    const search = searchParams.get("search") || "";
    const tier = searchParams.get("tier") || "";
    const sort = searchParams.get("sort") || "createdAt";
    const order = searchParams.get("order") === "asc" ? "asc" : "desc";

    // Build where clause
    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }
    if (tier && ["FREE", "SMART", "INTELLIGENCE"].includes(tier)) {
      where.tier = tier;
    }

    // Parallel: count + fetch
    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { [sort]: order },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          tier: true,
          subscriptionStatus: true,
          subscriptionStart: true,
          createdAt: true,
          _count: {
            select: {
              atsScans: true,
              tailoredResumes: true,
              applications: true,
              resumes: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        scans: u._count.atsScans,
        tailored: u._count.tailoredResumes,
        applications: u._count.applications,
        resumes: u._count.resumes,
        _count: undefined,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin users error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
