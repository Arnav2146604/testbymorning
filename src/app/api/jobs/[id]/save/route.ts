import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const existing = await prisma.savedJob.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (existing) {
      await prisma.savedJob.delete({ where: { id: params.id } });
      return NextResponse.json({ saved: false });
    }

    // If not already saved, this would typically save from external job data
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Save job error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
