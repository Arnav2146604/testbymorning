import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/db";
import { createCustomer, createSubscription } from "@/lib/payments/razorpay";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { plan } = await req.json();
    if (!plan || !["SMART", "INTELLIGENCE"].includes(plan)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    // Create or get Razorpay customer
    const customerId = await createCustomer(user.id, user.email!, user.name || undefined);

    // Create subscription
    const subscription = await createSubscription(customerId, plan as "SMART" | "INTELLIGENCE");

    return NextResponse.json({
      subscriptionId: subscription.id,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create subscription error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
