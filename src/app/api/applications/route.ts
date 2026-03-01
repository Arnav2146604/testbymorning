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

    const applications = await prisma.application.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({
      applications: applications.map((a) => ({
        id: a.id,
        company: a.company,
        role: a.role,
        status: a.status,
        appliedDate: a.appliedDate || a.createdAt,
        resumeVersion: a.resumeVersion,
        notes: a.notes,
        url: a.url,
      })),
    });
  } catch (error) {
    console.error("Fetch applications error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const { company, role, url, status, notes } = await req.json();

    if (!company || !role) {
      return NextResponse.json({ error: "Company and role are required" }, { status: 400 });
    }

    const application = await prisma.application.create({
      data: {
        userId: user.id,
        company,
        role,
        url: url || null,
        status: status || "SAVED",
        notes: notes || null,
      },
    });

    return NextResponse.json(application);
  } catch (error) {
    console.error("Create application error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
