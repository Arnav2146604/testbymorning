import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { generateResumePDF, generateResumeHTML } from "@/lib/pdf/generator";
import type { StructuredResume } from "@/types/resume";

export async function GET(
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

    const tailored = await prisma.tailoredResume.findFirst({
      where: { id: params.id, userId: user.id },
      include: { resume: { select: { fileName: true } } },
    });

    if (!tailored) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const format = req.nextUrl.searchParams.get("format") || "pdf";
    const structured = tailored.tailoredContent as unknown as StructuredResume;
    const baseName = tailored.resume.fileName.replace(/\.\w+$/, "");

    if (format === "html") {
      // Return HTML preview
      const html = generateResumeHTML(structured);
      return new NextResponse(html, {
        headers: {
          "Content-Type": "text/html",
          "Content-Disposition": `inline; filename="tailored-${baseName}.html"`,
        },
      });
    }

    if (format === "json") {
      // Return raw JSON
      const content = JSON.stringify(tailored.tailoredContent, null, 2);
      return new NextResponse(content, {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="tailored-${baseName}.json"`,
        },
      });
    }

    // Default: PDF
    const pdfBuffer = await generateResumePDF(structured);
    if (!pdfBuffer) {
      return NextResponse.json(
        { error: "PDF generation failed" },
        { status: 500 }
      );
    }

    // Check if it's actually a PDF or HTML fallback
    const isPDF = pdfBuffer[0] === 0x25 && pdfBuffer[1] === 0x50; // %P
    const contentType = isPDF ? "application/pdf" : "text/html";
    const ext = isPDF ? "pdf" : "html";

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="tailored-${baseName}.${ext}"`,
        "Content-Length": pdfBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
