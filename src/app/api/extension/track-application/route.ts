import { NextRequest, NextResponse } from "next/server";
import { verifyExtensionToken } from "@/lib/auth/extension";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const user = await verifyExtensionToken(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { company, role, url, status, notes } = await req.json();

    if (!company || !role) {
      return NextResponse.json(
        { error: "Company and role required" },
        { status: 400 }
      );
    }

    // Check if application already exists for this URL
    let application = url
      ? await prisma.application.findFirst({
          where: { userId: user.userId, url },
        })
      : null;

    if (application) {
      // Update existing application
      const validStatuses = [
        "SAVED", "APPLYING", "APPLIED", "VIEWED",
        "INTERVIEWING", "OFFERED", "ACCEPTED", "REJECTED", "WITHDRAWN",
      ];
      const newStatus = validStatuses.includes(status) ? status : application.status;

      application = await prisma.application.update({
        where: { id: application.id },
        data: {
          status: newStatus,
          notes: notes || application.notes,
          appliedDate:
            newStatus === "APPLIED" && !application.appliedDate
              ? new Date()
              : application.appliedDate,
        },
      });

      // Log status change event
      if (newStatus !== application.status) {
        await prisma.applicationEvent.create({
          data: {
            applicationId: application.id,
            type: "STATUS_CHANGE",
            data: { from: application.status, to: newStatus },
          },
        }).catch(console.error);
      }
    } else {
      // Create new application
      application = await prisma.application.create({
        data: {
          userId: user.userId,
          company,
          role,
          url: url || null,
          status: status || "APPLIED",
          source: "extension",
          notes: notes || null,
          appliedDate: status === "APPLIED" ? new Date() : null,
        },
      });
    }

    // Track analytics event
    prisma.analyticsEvent
      .create({
        data: {
          userId: user.userId,
          event: "APPLICATION_TRACKED",
          data: { company, role, source: "extension" },
        },
      })
      .catch(console.error);

    return NextResponse.json({
      message: "Application tracked",
      id: application.id,
      status: application.status,
    });
  } catch (error) {
    console.error("Track application error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
