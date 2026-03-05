"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { FinanceGraph } from "@/components/graffiti/FinanceGraph";

const container = { visible: { transition: { staggerChildren: 0.12 } } };
const item = {
  hidden: { opacity: 0, y: 30, filter: "blur(10px)", scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    scale: 1,
    transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }
  },
};

const plans = [
  {
    name: "ATS Scanner",
    price: "₹0",
    period: "forever",
    description: "Get started with free resume analysis",
    features: [
      "3 resume scans per day",
      "ATS compatibility score",
      "Keyword gap analysis",
      "Format & readability checks",
      "Actionable suggestions",
    ],
    cta: "Start Free",
    href: "/scan",
    popular: false,
  },
  {
    name: "Smart Tailoring",
    price: "₹499",
    period: "/month",
    description: "AI-powered resume optimization",
    features: [
      "Everything in Free",
      "20 tailored resumes/month",
      "JD-specific rewriting",
      "Cover letter generator",
      "Before/after comparison",
      "PDF download",
      "Priority support",
    ],
    cta: "Start Smart",
    href: "/upgrade",
    popular: true,
  },
  {
    name: "Job Intelligence",
    price: "₹1,499",
    period: "/month",
    description: "Full job search command center",
    features: [
      "Everything in Smart",
      "Unlimited tailoring",
      "Curated job feed",
      "AI match scoring",
      "Application tracker",
      "Analytics dashboard",
      "Chrome extension",
      "Skills gap insights",
    ],
    cta: "Go Intelligence",
    href: "/upgrade",
    popular: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 relative">
      <FinanceGraph className="top-0 right-10" />

      <div className="section-container relative z-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="text-center mb-16"
        >
          <motion.p variants={item} className="text-caption uppercase text-accent-primary mb-3">
            Pricing
          </motion.p>
          <motion.h2 variants={item} className="text-display-lg mb-4">
            Invest in your <span className="gradient-text">career</span>
          </motion.h2>
          <motion.p variants={item} className="text-text-secondary text-lg">
            Cancel anytime. No hidden fees.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto"
        >
          {plans.map((plan, i) => (
            <motion.div key={i} variants={item} whileHover={{ scale: 1.02, y: -8 }} transition={{ duration: 0.3 }}>
              <GlassCard className={`h-full flex flex-col ${plan.popular ? "border-accent-primary/30 relative" : ""}`}>
                {plan.popular && (
                  <div className="absolute margin-top-3 -top-1 left-1/2 -translate-x-1/2 badge">Most Popular</div>
                )}
                <div className="mb-6">
                  <h3 className="text-h3 mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="font-mono text-4xl font-bold gradient-text">{plan.price}</span>
                    <span className="text-text-secondary text-sm">{plan.period}</span>
                  </div>
                  <p className="text-text-secondary text-sm">{plan.description}</p>
                </div>

                <ul className="space-y-3 flex-1 mb-8">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-text-secondary">
                      <Check size={16} className="mt-0.5 text-accent-success flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link href={plan.href}>
                  <Button
                    variant={plan.popular ? "primary" : "glass"}
                    className="w-full"
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
