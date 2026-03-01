import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const coverLetter = await prisma.coverLetter.findFirst({
      where: { id: params.id, userId: session.user.id },
      select: {
        id: true,
        content: true,
        company: true,
        role: true,
        tone: true,
        jobDescription: true,
        createdAt: true,
      },
    });

    if (!coverLetter) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json(coverLetter);
  } catch (error) {
    console.error("Fetch cover letter error:", error);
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
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.coverLetter.deleteMany({
      where: { id: params.id, userId: session.user.id },
    });

    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    console.error("Delete cover letter error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
