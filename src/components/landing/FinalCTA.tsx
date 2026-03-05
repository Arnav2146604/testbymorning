"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { ArrowRight, Sparkles } from "lucide-react";

export default function FinalCTA() {
  return (
    <section className="py-32 relative overflow-hidden">
      {/* Gradient orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent-primary/8 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-accent-secondary/6 rounded-full blur-[100px]" />
      </div>

      <div className="section-container relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40, filter: "blur(20px)", scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-primary/10 border border-accent-primary/20 text-accent-primary text-xs font-medium mb-8">
            <Sparkles size={14} />
            Join 10,000+ job seekers
          </div>

          <h2 className="text-display-xl max-w-3xl mx-auto mb-6">
            Stop getting <span className="gradient-text">rejected by robots.</span>{" "}
            Start getting hired by morning.
          </h2>

          <p className="text-text-secondary text-lg max-w-xl mx-auto mb-10">
            Upload your resume now and get your free ATS score in under 60 seconds. No credit card required.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/scan">
              <Button variant="primary" size="lg" className="min-w-[200px]">
                Scan my resume free
                <ArrowRight size={18} />
              </Button>
            </Link>
            <Link href="/upgrade">
              <Button variant="glass" size="lg" className="min-w-[200px]">
                See pricing
              </Button>
            </Link>
          </div>

          <p className="text-text-secondary/50 text-xs mt-6">
            Free forever • No credit card • 60-second results
          </p>
        </motion.div>
      </div>
    </section>
  );
}
