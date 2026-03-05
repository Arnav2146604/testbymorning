"use client";

import { motion } from "framer-motion";
import { Upload, BarChart3, Wand2, Rocket } from "lucide-react";

const container = { visible: { transition: { staggerChildren: 0.15 } } };
const item = {
  hidden: { opacity: 0, y: 30, filter: "blur(10px)", scale: 0.95, rotateY: -10 },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    scale: 1,
    rotateY: 0,
    transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }
  },
};

const steps = [
  { icon: Upload, title: "Upload your resume", description: "Drop your PDF or DOCX file — we handle the rest." },
  { icon: BarChart3, title: "Get your ATS score", description: "Detailed breakdown of formatting, keywords, impact, and more." },
  { icon: Wand2, title: "AI tailors your resume", description: "Paste a job description and watch AI optimize every bullet." },
  { icon: Rocket, title: "Apply with confidence", description: "Download your tailored resume and track your applications." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24">
      <div className="section-container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="text-center mb-16"
        >
          <motion.p variants={item} className="text-caption uppercase text-accent-primary mb-3">
            How it works
          </motion.p>
          <motion.h2 variants={item} className="text-display-lg">
            Four steps to your <span className="gradient-text">dream job</span>
          </motion.h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="grid grid-cols-1 md:grid-cols-4 gap-6"
        >
          {steps.map((step, i) => (
            <motion.div key={i} variants={item} whileHover={{ scale: 1.05, y: -8 }} transition={{ duration: 0.3 }} className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-accent-primary/10 flex items-center justify-center">
                    <step.icon className="w-7 h-7 text-accent-primary" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent-secondary text-white text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-h3 mb-2">{step.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{step.description}</p>
              </div>
              {/* Connector line */}
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[calc(50%+40px)] w-[calc(100%-80px)] h-[1px] bg-gradient-to-r from-accent-primary/30 to-accent-secondary/30" />
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
