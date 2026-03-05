"use client";

import { motion } from "framer-motion";
import { ScanSearch, Wand2, Briefcase, ArrowRight } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";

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
const hoverEffect = {
  whileHover: { scale: 1.02, y: -5 },
  transition: { duration: 0.3, ease: "easeOut" },
};

const features = [
  {
    icon: ScanSearch,
    tier: "Free",
    title: "ATS Scanner",
    price: "₹0",
    description: "Upload → Score → Gaps → Fix",
    details: [
      "Comprehensive ATS compatibility score",
      "Keyword gap analysis",
      "Format and readability checks",
      "Section completeness audit",
      "Actionable improvement suggestions",
    ],
    color: "accent-success",
  },
  {
    icon: Wand2,
    tier: "₹499/mo",
    title: "Smart Tailoring",
    price: "₹499",
    description: "Paste JD → AI rewrites → Score 90+ → Download",
    details: [
      "AI-powered resume rewriting",
      "JD-specific keyword optimization",
      "Before/after score comparison",
      "Cover letter generator",
      "Multiple tone options",
    ],
    color: "accent-primary",
    popular: true,
  },
  {
    icon: Briefcase,
    tier: "₹1,499/mo",
    title: "Job Intelligence",
    price: "₹1,499",
    description: "Job feed → Match scores → Track → Win",
    details: [
      "Curated job feed with match scores",
      "Kanban application tracker",
      "Chrome extension for one-click save",
      "Personal analytics dashboard",
      "Skills gap analysis across all JDs",
    ],
    color: "accent-secondary",
  },
];

export default function FeatureShowcase() {
  return (
    <section id="features" className="py-24">
      <div className="section-container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="text-center mb-16"
        >
          <motion.p variants={item} className="text-caption uppercase text-accent-primary mb-3">
            Everything you need
          </motion.p>
          <motion.h2 variants={item} className="text-display-lg mb-4">
            Three tiers. One mission.
          </motion.h2>
          <motion.p variants={item} className="text-text-secondary text-lg max-w-2xl mx-auto">
            From free ATS scanning to full job search intelligence — choose the level that matches your ambition.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {features.map((feature, i) => (
            <motion.div key={i} variants={item} whileHover={{ scale: 1.02, y: -5 }} transition={{ duration: 0.3 }}>
              <GlassCard className={`h-full relative ${feature.popular ? "border-accent-primary/30" : ""}`}>
                {feature.popular && (
                  <div className="absolute left-1/2 -translate-x-1/2 badge">Most Popular</div>
                )}
                <div className={`w-12 h-12 rounded-xl bg-${feature.color}/10 flex items-center justify-center mb-5`}>
                  <feature.icon className={`w-6 h-6 text-${feature.color}`} />
                </div>
                <p className="text-caption uppercase text-text-secondary mb-1">{feature.tier}</p>
                <h3 className="text-h3 mb-2">{feature.title}</h3>
                <p className="text-text-secondary mb-6">{feature.description}</p>
                <ul className="space-y-3">
                  {feature.details.map((detail, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-text-secondary">
                      <ArrowRight size={14} className={`mt-0.5 text-${feature.color} flex-shrink-0`} />
                      {detail}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
