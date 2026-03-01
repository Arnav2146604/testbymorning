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

    const resume = await prisma.resume.findFirst({
      where: { id: params.id, userId: user.id },
      select: {
        id: true,
        fileName: true,
        fileUrl: true,
        fileType: true,
        fileSize: true,
        rawText: true,
        parsedData: true,
        isDefault: true,
        createdAt: true,
      },
    });

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    return NextResponse.json(resume);
  } catch (error) {
    console.error("Get resume error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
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

    const { isDefault } = await req.json();

    // Verify ownership
    const resume = await prisma.resume.findFirst({
      where: { id: params.id, userId: user.id },
    });
    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    if (isDefault) {
      // Unset all others, set this one
      await prisma.$transaction([
        prisma.resume.updateMany({
          where: { userId: user.id, isDefault: true },
          data: { isDefault: false },
        }),
        prisma.resume.update({
          where: { id: params.id },
          data: { isDefault: true },
        }),
      ]);
    }

    return NextResponse.json({ message: "Updated" });
  } catch (error) {
    console.error("Update resume error:", error);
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

    // Verify ownership
    const resume = await prisma.resume.findFirst({
      where: { id: params.id, userId: user.id },
    });
    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    // Delete associated records first
    await prisma.$transaction([
      prisma.tailoredResume.deleteMany({ where: { resumeId: params.id } }),
      prisma.atsScan.deleteMany({ where: { resumeId: params.id } }),
      prisma.coverLetter.deleteMany({ where: { resumeId: params.id } }),
      prisma.resume.delete({ where: { id: params.id } }),
    ]);

    // If deleted resume was default, set the most recent remaining one as default
    if (resume.isDefault) {
      const latest = await prisma.resume.findFirst({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      });
      if (latest) {
        await prisma.resume.update({
          where: { id: latest.id },
          data: { isDefault: true },
        });
      }
    }

    return NextResponse.json({ message: "Resume deleted" });
  } catch (error) {
    console.error("Delete resume error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
