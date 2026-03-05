"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Button from "@/components/ui/Button";
import ScoreGauge from "@/components/ui/ScoreGauge";
import CircuitPattern from "@/components/graffiti/CircuitPattern";
import NetworkNodes from "@/components/graffiti/NetworkNodes";

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-x-clip pt-16">
      {/* Background graffiti with parallax */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1 }}
      >
        <CircuitPattern className="top-20 left-10" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay: 0.2 }}
      >
        <NetworkNodes className="top-0 right-0" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-accent-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="section-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Copy */}
          <motion.div
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="badge mb-6"
            >
              ✨ Free ATS Scanner — No signup required
            </motion.div>

            <h1 className="text-display-hero leading-tight mb-6">
              Your Resume.{" "}
              <span className="gradient-text">Reimagined by AI.</span>
            </h1>

            <p className="text-body text-text-secondary max-w-lg mb-8 text-lg">
              Score, optimize, and tailor your resume for any job. Land interviews, not rejection emails.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <Link href="/scan">
                <Button variant="primary" size="lg">
                  Scan Your Resume Free
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button variant="glass" size="lg">
                  See How It Works
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full border-2 border-bg-primary"
                    style={{
                      background: `linear-gradient(135deg, hsl(${i * 60}, 70%, 60%), hsl(${i * 60 + 40}, 70%, 50%))`,
                    }}
                  />
                ))}
              </div>
              <p className="text-text-secondary text-sm">
                Trusted by <span className="text-text-primary font-semibold">10,000+</span> job seekers
              </p>
            </div>
          </motion.div>

          {/* Right: Animated score mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30, filter: "blur(10px)" }}
            whileInView={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:flex justify-center"
          >
            <div className="glass-card p-10 relative">
              <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/5 to-accent-secondary/5 rounded-[16px]" />
              <div className="relative z-10 flex flex-col items-center">
                <p className="text-caption uppercase text-text-secondary mb-4">ATS Compatibility Score</p>
                <ScoreGauge score={94} size={220} />
                <div className="mt-6 grid grid-cols-2 gap-4 w-full max-w-xs">
                  <div className="text-center p-3 rounded-lg bg-white/[0.03]">
                    <p className="text-accent-success font-mono font-bold text-lg">92%</p>
                    <p className="text-text-tertiary text-xs mt-1">Keywords</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-white/[0.03]">
                    <p className="text-accent-primary font-mono font-bold text-lg">96%</p>
                    <p className="text-text-tertiary text-xs mt-1">Format</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-white/[0.03]">
                    <p className="text-accent-warning font-mono font-bold text-lg">88%</p>
                    <p className="text-text-tertiary text-xs mt-1">Impact</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-white/[0.03]">
                    <p className="text-accent-success font-mono font-bold text-lg">95%</p>
                    <p className="text-text-tertiary text-xs mt-1">Sections</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
