import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";

export async function PATCH(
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

    const application = await prisma.application.findFirst({
      where: { id: params.id, userId: user.id },
    });
    if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const updates = await req.json();
    const allowedFields = ["status", "notes", "resumeVersion"];
    const data: Record<string, any> = {};
    for (const key of allowedFields) {
      if (updates[key] !== undefined) data[key] = updates[key];
    }

    if (updates.status === "APPLIED" && !application.appliedDate) {
      data.appliedDate = new Date();
    }

    const updated = await prisma.application.update({
      where: { id: params.id },
      data,
    });

    // Create event
    if (updates.status) {
      await prisma.applicationEvent.create({
        data: {
          applicationId: params.id,
          type: "STATUS_CHANGE",
          data: {
            fromStatus: application.status,
            toStatus: updates.status,
          },
        },
      }).catch(console.error);
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Update application error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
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

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const application = await prisma.application.findFirst({
      where: { id: params.id, userId: user.id },
    });
    if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await prisma.applicationEvent.deleteMany({ where: { applicationId: params.id } });
    await prisma.application.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete application error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
