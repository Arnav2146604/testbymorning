import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import crypto from "crypto";
import { sendEmail } from "@/lib/email/resend";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Always return success to prevent email enumeration
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true, name: true, email: true },
    });

    if (user) {
      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString("hex");
      const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

      // Store token with 1-hour expiry
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken: hashedToken,
          resetTokenExpiry: new Date(Date.now() + 3600000), // 1 hour
        },
      });

      // Send reset email
      const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://hiredbymorning.com"}/reset-password?token=${resetToken}`;

      const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>
  body { margin: 0; padding: 0; background: #0A0A0F; font-family: -apple-system, sans-serif; }
  .container { max-width: 560px; margin: 0 auto; padding: 40px 24px; }
  .card { background: #12121A; border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; padding: 32px; }
  .logo { text-align: center; margin-bottom: 24px; font-size: 20px; font-weight: 700; color: #4F7CFF; }
  h2 { color: #F1F5F9; font-size: 18px; margin: 0 0 8px; }
  p { color: #94A3B8; font-size: 14px; line-height: 1.6; margin: 0 0 16px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #4F7CFF, #3B5BDB); color: white !important; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; font-size: 14px; }
  .small { font-size: 12px; color: #475569; }
</style></head><body><div class="container"><div class="card">
  <div class="logo">hiredbymorning</div>
  <h2>Password Reset</h2>
  <p>Hey ${user.name || "there"}, we received a request to reset your password. Click the button below to set a new one:</p>
  <p style="text-align:center;margin:24px 0"><a href="${resetUrl}" class="btn">Reset Password →</a></p>
  <p class="small">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
  <p class="small">Or copy this link: ${resetUrl}</p>
</div></div></body></html>`;

      sendEmail({
        to: user.email,
        subject: "Reset your password — hiredbymorning",
        html,
      }).catch(console.error);
    }

    // Always return success
    return NextResponse.json({ message: "If an account exists, a reset link has been sent." });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
