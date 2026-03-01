import { jwtVerify } from "jose";
import { NextRequest } from "next/server";

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || "hbm-secret-key"
);

export interface ExtensionUser {
  userId: string;
  email: string;
}

export async function verifyExtensionToken(
  req: NextRequest
): Promise<ExtensionUser | null> {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) return null;

    const token = authHeader.slice(7);
    const { payload } = await jwtVerify(token, JWT_SECRET);

    if (!payload.userId || !payload.email) return null;

    return {
      userId: payload.userId as string,
      email: payload.email as string,
    };
  } catch {
    return null;
  }
}
