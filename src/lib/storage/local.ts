import fs from "fs";
import path from "path";

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

function ensureDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export async function saveLocalFile(
  buffer: Buffer,
  key: string
): Promise<string> {
  ensureDir();
  // Sanitize key: keep only safe characters, limit length
  const safeName = key
    .replace(/[^a-zA-Z0-9._\-/]/g, "_")
    .replace(/\//g, "__")
    .slice(-120);
  const filePath = path.join(UPLOADS_DIR, safeName);
  fs.writeFileSync(filePath, buffer);
  return `/uploads/${safeName}`;
}

export async function deleteLocalFile(key: string): Promise<void> {
  const safeName = key
    .replace(/^\/uploads\//, "")
    .replace(/[^a-zA-Z0-9._\-]/g, "_");
  const filePath = path.join(UPLOADS_DIR, safeName);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

export async function readLocalFile(url: string): Promise<Buffer> {
  const safeName = url.replace(/^\/uploads\//, "");
  const filePath = path.join(UPLOADS_DIR, safeName);
  return fs.readFileSync(filePath);
}
