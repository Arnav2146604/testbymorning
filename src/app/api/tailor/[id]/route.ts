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

    const tailored = await prisma.tailoredResume.findFirst({
      where: { id: params.id, userId: user.id },
      include: {
        resume: {
          select: { fileName: true, fileType: true },
        },
      },
    });

    if (!tailored) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: tailored.id,
      targetRole: tailored.targetRole,
      targetCompany: tailored.targetCompany,
      jobDescription: tailored.jobDescription,
      originalContent: tailored.originalContent,
      tailoredContent: tailored.tailoredContent,
      changesSummary: tailored.changesSummary,
      atsScoreBefore: tailored.atsScoreBefore,
      atsScoreAfter: tailored.atsScoreAfter,
      resume: tailored.resume,
      createdAt: tailored.createdAt,
    });
  } catch (error) {
    console.error("Get tailored resume error:", error);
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

    await prisma.tailoredResume.deleteMany({
      where: { id: params.id, userId: user.id },
    });

    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    console.error("Delete tailored resume error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
