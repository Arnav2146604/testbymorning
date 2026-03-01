import { prisma } from "@/lib/db";
import { getPlanTier } from "./razorpay";
import { sendEmail, emailTemplates } from "@/lib/email/resend";

interface RazorpayWebhookEvent {
  event: string;
  payload: {
    subscription?: { entity: any };
    payment?: { entity: any };
  };
}

export async function handleWebhookEvent(event: RazorpayWebhookEvent) {
  const { event: eventType, payload } = event;

  switch (eventType) {
    case "subscription.activated": {
      const sub = payload.subscription?.entity;
      if (!sub) break;

      const user = await prisma.user.findFirst({
        where: { razorpayCustomerId: sub.customer_id },
      });
      if (!user) break;

      const tier = getPlanTier(sub.plan_id);

      await prisma.user.update({
        where: { id: user.id },
        data: {
          tier,
          razorpaySubscriptionId: sub.id,
          subscriptionStatus: "ACTIVE",
          subscriptionStart: new Date(sub.current_start * 1000),
          subscriptionEnd: new Date(sub.current_end * 1000),
        },
      });

      await prisma.analyticsEvent.create({
        data: {
          userId: user.id,
          event: "SUBSCRIPTION_STARTED",
          data: { tier, planId: sub.plan_id },
        },
      });

      await sendEmail(
        user.email,
        "Welcome to Hiredbymorning " + tier + "!",
        emailTemplates.subscriptionActivated(user.name || user.email, tier)
      );
      break;
    }

    case "subscription.charged": {
      const sub = payload.subscription?.entity;
      if (!sub) break;

      const user = await prisma.user.findFirst({
        where: { razorpaySubscriptionId: sub.id },
      });
      if (!user) break;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          subscriptionStatus: "ACTIVE",
          subscriptionEnd: new Date(sub.current_end * 1000),
        },
      });
      break;
    }

    case "subscription.cancelled": {
      const sub = payload.subscription?.entity;
      if (!sub) break;

      const user = await prisma.user.findFirst({
        where: { razorpaySubscriptionId: sub.id },
      });
      if (!user) break;

      await prisma.user.update({
        where: { id: user.id },
        data: { subscriptionStatus: "CANCELLED" },
      });

      await prisma.analyticsEvent.create({
        data: {
          userId: user.id,
          event: "SUBSCRIPTION_CANCELLED",
          data: { tier: user.tier },
        },
      });
      break;
    }

    case "subscription.paused": {
      const sub = payload.subscription?.entity;
      if (!sub) break;

      await prisma.user.updateMany({
        where: { razorpaySubscriptionId: sub.id },
        data: { subscriptionStatus: "PAUSED" },
      });
      break;
    }

    case "payment.failed": {
      const payment = payload.payment?.entity;
      if (!payment) break;

      const user = await prisma.user.findFirst({
        where: { razorpayCustomerId: payment.customer_id },
      });
      if (!user) break;

      await prisma.user.update({
        where: { id: user.id },
        data: { subscriptionStatus: "PAST_DUE" },
      });

      await sendEmail(
        user.email,
        "Payment Failed - Hiredbymorning",
        emailTemplates.paymentFailed(user.name || user.email)
      );
      break;
    }

    default:
      console.log(`Unhandled Razorpay webhook event: ${eventType}`);
  }
}
