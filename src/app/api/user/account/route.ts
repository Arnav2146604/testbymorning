import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { cancelSubscription } from "@/lib/payments/razorpay";

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Cancel subscription if active
    if (user.razorpaySubscriptionId && user.subscriptionStatus === "ACTIVE") {
      await cancelSubscription(user.razorpaySubscriptionId).catch(console.error);
    }

    // Delete all user data in order (respecting foreign keys)
    await prisma.$transaction([
      prisma.analyticsEvent.deleteMany({ where: { userId: user.id } }),
      prisma.applicationEvent.deleteMany({
        where: { application: { userId: user.id } },
      }),
      prisma.application.deleteMany({ where: { userId: user.id } }),
      prisma.savedJob.deleteMany({ where: { userId: user.id } }),
      prisma.coverLetter.deleteMany({ where: { userId: user.id } }),
      prisma.tailoredResume.deleteMany({ where: { userId: user.id } }),
      prisma.atsScan.deleteMany({ where: { userId: user.id } }),
      prisma.resume.deleteMany({ where: { userId: user.id } }),
      prisma.user.delete({ where: { id: user.id } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete account error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
