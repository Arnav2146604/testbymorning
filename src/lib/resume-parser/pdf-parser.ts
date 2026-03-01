export async function parsePDF(buffer: Buffer): Promise<string> {
  try {
    // Dynamic import avoids Turbopack bundling issues with pdf-parse's
    // dynamic require(`./pdf.js/${version}/build/pdf.js`) internals.
    const pdfParse = (await import("pdf-parse")).default;
    const data = await pdfParse(buffer, {
      max: 10, // max pages
    });
    return data.text || "";
  } catch (error) {
    console.error("PDF parsing error:", error);
    throw new Error("Failed to parse PDF. The file may be corrupt or password-protected.");
  }
}

export function cleanParsedText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\t+/g, " ")
    .replace(/ {2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
