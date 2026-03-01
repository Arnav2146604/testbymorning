import { NextRequest, NextResponse } from "next/server";
import { verifyExtensionToken } from "@/lib/auth/extension";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const user = await verifyExtensionToken(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, company, location, url, description, source } =
      await req.json();

    if (!title || !url) {
      return NextResponse.json(
        { error: "Title and URL required" },
        { status: 400 }
      );
    }

    // Check if already saved
    const existing = await prisma.savedJob.findFirst({
      where: {
        userId: user.userId,
        url,
      },
    });

    if (existing) {
      return NextResponse.json({ message: "Already saved", id: existing.id });
    }

    // Save job
    const savedJob = await prisma.savedJob.create({
      data: {
        userId: user.userId,
        title,
        company: company || "Unknown",
        location: location || null,
        url,
        description: description?.substring(0, 10000) || "",
        source: source || "extension",
      },
    });

    // Auto-create application entry as SAVED
    await prisma.application.create({
      data: {
        userId: user.userId,
        company: company || "Unknown",
        role: title,
        url,
        status: "SAVED",
        source: source || "extension",
      },
    });

    return NextResponse.json({
      message: "Job saved",
      id: savedJob.id,
    });
  } catch (error) {
    console.error("Save job error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
