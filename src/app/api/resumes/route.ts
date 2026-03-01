import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { parseResume } from "@/lib/resume-parser";
import { uploadFile, generateResumeKey } from "@/lib/storage/s3";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export async function POST(req: NextRequest) {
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

    const formData = await req.formData();
    const file = formData.get("file") as File;
    const setAsDefault = formData.get("default") === "true";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File must be under 5MB" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only PDF and DOCX files are accepted" },
        { status: 400 }
      );
    }

    // Check resume count limit (max 10 for free, 50 for paid)
    const resumeCount = await prisma.resume.count({ where: { userId: user.id } });
    const limit = 10; // Can be tier-based
    if (resumeCount >= limit) {
      return NextResponse.json(
        { error: `Maximum ${limit} resumes allowed. Delete old ones to upload new.` },
        { status: 429 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Parse resume content (pass MIME type, not filename)
    const parsed = await parseResume(buffer, file.type);

    // Upload to storage (local fallback when S3 not configured)
    const key = generateResumeKey(user.id, file.name);
    let fileUrl = "";
    try {
      fileUrl = await uploadFile(buffer, key, file.type);
    } catch (err) {
      console.warn("Storage upload failed, continuing:", err);
    }

    // Unset other defaults if this will be default
    if (setAsDefault) {
      await prisma.resume.updateMany({
        where: { userId: user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    // Save to database
    const resume = await prisma.resume.create({
      data: {
        userId: user.id,
        fileName: file.name,
        fileUrl,
        fileType: file.type,
        fileSize: file.size,
        rawText: parsed.rawText,
        parsedData: parsed.parsedData as any,
        isDefault: setAsDefault || resumeCount === 0, // First resume is always default
      },
    });

    return NextResponse.json({
      id: resume.id,
      fileName: resume.fileName,
      fileSize: resume.fileSize,
      isDefault: resume.isDefault,
      createdAt: resume.createdAt,
    });
  } catch (error) {
    console.error("Upload resume error:", error);
    return NextResponse.json(
      { error: "Failed to upload resume" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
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

    const resumes = await prisma.resume.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        fileName: true,
        fileType: true,
        fileSize: true,
        isDefault: true,
        createdAt: true,
        _count: {
          select: {
            atsScans: true,
            tailoredResumes: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ resumes });
  } catch (error) {
    console.error("List resumes error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
