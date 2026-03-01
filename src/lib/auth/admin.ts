import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase());

export async function isAdmin(): Promise<{ isAdmin: boolean; userId?: string }> {
  const session = await auth();
  if (!session?.user?.email) return { isAdmin: false };

  const email = session.user.email.toLowerCase();
  if (!ADMIN_EMAILS.includes(email)) return { isAdmin: false };

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  return { isAdmin: true, userId: user?.id };
}
