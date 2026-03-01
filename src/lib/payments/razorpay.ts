import Razorpay from "razorpay";
import crypto from "crypto";
import { db } from "@/lib/db";
import { Tier } from "@prisma/client";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function createCustomer(userId: string, email: string, name?: string) {
  const existing = await db.user.findUnique({
    where: { id: userId },
    select: { razorpayCustomerId: true },
  });

  if (existing?.razorpayCustomerId) return existing.razorpayCustomerId;

  const customer = await razorpay.customers.create({
    name: name || email.split("@")[0],
    email,
    fail_existing: 0 as any,
  });

  const customerId = (customer as any).id;

  await db.user.update({
    where: { id: userId },
    data: { razorpayCustomerId: customerId },
  });

  return customerId;
}

export async function createSubscription(
  customerId: string,
  planTier: "SMART" | "INTELLIGENCE"
) {
  const planId =
    planTier === "SMART"
      ? process.env.RAZORPAY_PLAN_SMART!
      : process.env.RAZORPAY_PLAN_INTELLIGENCE!;

  const subscription = await razorpay.subscriptions.create({
    plan_id: planId,
    total_count: 12,
    quantity: 1,
  } as any);

  return subscription as any;
}

export async function cancelSubscription(subscriptionId: string) {
  const result = await razorpay.subscriptions.cancel(subscriptionId, false);
  return result;
}

export function verifyWebhookSignature(
  body: string,
  signature: string
): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

export function getPlanTier(planId: string): Tier {
  if (planId === process.env.RAZORPAY_PLAN_SMART) return "SMART";
  if (planId === process.env.RAZORPAY_PLAN_INTELLIGENCE) return "INTELLIGENCE";
  return "FREE";
}

export default razorpay;
