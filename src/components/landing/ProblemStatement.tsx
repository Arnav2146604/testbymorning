"use client";

import { motion } from "framer-motion";
import { Users, ShieldX, Target } from "lucide-react";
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

const problems = [
  {
    icon: Users,
    stat: "250+",
    text: "applicants per job. You need to stand out.",
  },
  {
    icon: ShieldX,
    stat: "75%",
    text: "of resumes are rejected by ATS before a human sees them.",
  },
  {
    icon: Target,
    stat: "40+",
    text: "jobs you're applying to. You need a system.",
  },
];

export default function ProblemStatement() {
  return (
    <section className="py-24">
      <div className="section-container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="text-center mb-16"
        >
          <motion.h2 variants={item} className="text-display-lg mb-4">
            The job market is broken.{" "}
            <span className="gradient-text">Here&apos;s the fix.</span>
          </motion.h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {problems.map((problem, i) => (
            <motion.div key={i} variants={item}>
              <GlassCard className="text-center h-full">
                <div className="w-14 h-14 rounded-2xl bg-accent-primary/10 flex items-center justify-center mx-auto mb-5">
                  <problem.icon className="w-7 h-7 text-accent-primary" />
                </div>
                <p className="font-mono text-3xl font-bold gradient-text mb-3">{problem.stat}</p>
                <p className="text-text-secondary leading-relaxed">{problem.text}</p>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
