import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const scan = await prisma.atsScan.findFirst({
      where: { id: params.id, userId: user.id },
      include: {
        resume: { select: { fileName: true, fileType: true, fileSize: true } },
      },
    });

    if (!scan) {
      return NextResponse.json({ error: "Scan not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: scan.id,
      overallScore: scan.overallScore,
      formatScore: scan.formatScore,
      keywordScore: scan.keywordScore,
      impactScore: scan.impactScore,
      sectionScore: scan.sectionScore,
      readabilityScore: scan.readabilityScore,
      gaps: scan.gaps,
      strengths: scan.strengths,
      jobDescription: scan.jobDescriptionText,
      resume: scan.resume,
      createdAt: scan.createdAt,
    });
  } catch (error) {
    console.error("Get scan error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await prisma.atsScan.deleteMany({
      where: { id: params.id, userId: user.id },
    });

    return NextResponse.json({ message: "Scan deleted" });
  } catch (error) {
    console.error("Delete scan error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
