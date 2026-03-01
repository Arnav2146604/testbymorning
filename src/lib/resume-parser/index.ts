import { parsePDF, cleanParsedText } from "./pdf-parser";
import { parseDOCX } from "./docx-parser";
import { structureResume } from "./structurer";
import type { ParsedResume } from "@/types/resume";

export async function parseResume(
  buffer: Buffer,
  mimeType: string
): Promise<{ rawText: string; parsedData: ParsedResume }> {
  let rawText: string;

  if (mimeType === "application/pdf") {
    rawText = await parsePDF(buffer);
  } else if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    rawText = await parseDOCX(buffer);
  } else {
    throw new Error(`Unsupported file type: ${mimeType}`);
  }

  rawText = cleanParsedText(rawText);

  if (rawText.length < 50) {
    throw new Error(
      "Could not extract enough text from the file. The file may be image-based or corrupt."
    );
  }

  const parsedData = await structureResume(rawText);

  return { rawText, parsedData };
}

export { parsePDF, parseDOCX, structureResume };
