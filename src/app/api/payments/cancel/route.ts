import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { cancelSubscription } from "@/lib/payments/razorpay";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user?.razorpaySubscriptionId) {
      return NextResponse.json({ error: "No active subscription" }, { status: 400 });
    }

    await cancelSubscription(user.razorpaySubscriptionId);

    await prisma.user.update({
      where: { id: user.id },
      data: { subscriptionStatus: "CANCELLED" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Cancel subscription error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
