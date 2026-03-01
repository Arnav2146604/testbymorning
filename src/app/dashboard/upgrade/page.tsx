"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Check, CreditCard, Sparkles, Shield, Zap, Crown } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const plans = [
  {
    id: "SMART",
    name: "Smart Tailoring",
    price: 499,
    period: "/month",
    icon: Zap,
    features: [
      "Everything in Free",
      "20 tailored resumes/month",
      "JD-specific AI rewriting",
      "Cover letter generator",
      "Before/after comparison",
      "PDF export",
      "Priority support",
    ],
  },
  {
    id: "INTELLIGENCE",
    name: "Job Intelligence",
    price: 1499,
    period: "/month",
    icon: Crown,
    popular: true,
    features: [
      "Everything in Smart Tailoring",
      "Unlimited tailoring",
      "Curated AI job feed",
      "AI match scoring",
      "Application tracker (Kanban)",
      "Analytics dashboard",
      "Chrome extension",
      "Skills gap insights",
    ],
  },
];

const container = { visible: { transition: { staggerChildren: 0.1 } } };
const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function UpgradePage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState<string | null>(null);
  const userTier = (session?.user as any)?.tier || "FREE";

  async function handleUpgrade(planId: string) {
    setLoading(planId);
    try {
      const res = await fetch("/api/payments/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });

      if (!res.ok) {
        throw new Error("Failed to create subscription");
      }

      const { subscriptionId, razorpayKeyId, ...options } = await res.json();

      const razorpay = new window.Razorpay({
        key: razorpayKeyId,
        subscription_id: subscriptionId,
        name: "hiredbymorning",
        description: `${planId === "SMART" ? "Smart Tailoring" : "Job Intelligence"} Plan`,
        handler: async function (response: any) {
          // Verify payment on backend
          await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_subscription_id: response.razorpay_subscription_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          window.location.reload();
        },
        prefill: {
          name: session?.user?.name,
          email: session?.user?.email,
        },
        theme: { color: "#4F7CFF" },
      });

      razorpay.open();
    } catch (err) {
      console.error("Upgrade error:", err);
    } finally {
      setLoading(null);
    }
  }

  async function handleCancel() {
    if (!confirm("Are you sure you want to cancel your subscription? You'll retain access until the end of your billing period.")) return;

    try {
      await fetch("/api/payments/cancel", { method: "POST" });
      window.location.reload();
    } catch (err) {
      console.error("Cancel error:", err);
    }
  }

  return (
    <motion.div initial="hidden" animate="visible" variants={container} className="space-y-8 max-w-4xl mx-auto">
      <motion.div variants={item} className="text-center">
        <h1 className="text-display-sm mb-2">Upgrade your plan</h1>
        <p className="text-text-secondary text-sm">
          Unlock AI-powered tailoring and job intelligence
        </p>
      </motion.div>

      {/* Current plan banner */}
      {userTier !== "FREE" && (
        <motion.div variants={item}>
          <GlassCard className="border-accent-primary/20 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shield size={16} className="text-accent-primary" />
              <span className="text-sm font-medium text-text-primary">
                You&apos;re on the{" "}
                {userTier === "SMART" ? "Smart Tailoring" : "Job Intelligence"} plan
              </span>
            </div>
            <p className="text-xs text-text-secondary mb-3">
              Your subscription is active and renews monthly.
            </p>
            <Button variant="ghost" size="sm" onClick={handleCancel}>
              Cancel subscription
            </Button>
          </GlassCard>
        </motion.div>
      )}

      {/* Plan cards */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map((plan) => {
          const isCurrentPlan = userTier === plan.id;
          const isDowngrade =
            (userTier === "INTELLIGENCE" && plan.id === "SMART");

          return (
            <GlassCard
              key={plan.id}
              className={`flex flex-col relative ${
                plan.popular ? "border-accent-primary/30" : ""
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent-primary text-white text-[10px] font-bold">
                  <Sparkles size={10} />
                  BEST VALUE
                </div>
              )}

              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <plan.icon size={20} className="text-accent-primary" />
                  <h3 className="text-h3">{plan.name}</h3>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-4xl font-bold gradient-text">₹{plan.price.toLocaleString("en-IN")}</span>
                  <span className="text-text-secondary text-sm">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-3 flex-1 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                    <Check size={16} className="mt-0.5 text-accent-success flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                variant={isCurrentPlan ? "glass" : plan.popular ? "primary" : "glass"}
                className="w-full"
                disabled={isCurrentPlan || isDowngrade}
                isLoading={loading === plan.id}
                onClick={() => handleUpgrade(plan.id)}
              >
                {isCurrentPlan
                  ? "Current Plan"
                  : isDowngrade
                    ? "Contact Support"
                    : `Upgrade to ${plan.name}`}
              </Button>
            </GlassCard>
          );
        })}
      </motion.div>

      {/* Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />
    </motion.div>
  );
}
