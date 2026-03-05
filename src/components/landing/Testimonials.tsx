"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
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

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Product Manager at Flipkart",
    text: "My resume score jumped from 42 to 91 after tailoring. I got 3 interview calls in the first week itself.",
    stars: 5,
    avatar: "PS",
  },
  {
    name: "Rahul Deshmukh",
    role: "SDE-2 at Amazon",
    text: "The keyword gap analysis showed me exactly what I was missing. The AI rewrote my bullets without making anything up — just framed my experience better.",
    stars: 5,
    avatar: "RD",
  },
  {
    name: "Ananya Iyer",
    role: "Data Analyst at Razorpay",
    text: "I was applying to 50+ jobs with no response. After using the tailoring engine, my response rate went from 2% to 18%. Worth every rupee.",
    stars: 5,
    avatar: "AI",
  },
  {
    name: "Karthik Nair",
    role: "Frontend Developer at Swiggy",
    text: "The application tracker + job intelligence saved me hours every week. I could see exactly which companies viewed my profile.",
    stars: 5,
    avatar: "KN",
  },
  {
    name: "Sneha Gupta",
    role: "Marketing Lead at Zomato",
    text: "Finally a tool that understands Indian job market. The JD analysis is scarily accurate — it picks up on things I completely overlooked.",
    stars: 4,
    avatar: "SG",
  },
  {
    name: "Arjun Mehta",
    role: "DevOps Engineer at Infosys",
    text: "Used the free tier first to check my resume — the ATS score report was more detailed than paid tools I've tried. Upgrading was a no-brainer.",
    stars: 5,
    avatar: "AM",
  },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-24">
      <div className="section-container">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="text-center mb-16"
        >
          <motion.p variants={item} className="text-caption uppercase text-accent-primary mb-3">
            Testimonials
          </motion.p>
          <motion.h2 variants={item} className="text-display-lg mb-4">
            Loved by <span className="gradient-text">job seekers</span>
          </motion.h2>
          <motion.p variants={item} className="text-text-secondary text-lg">
            Join thousands who landed their dream jobs
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {testimonials.map((t, i) => (
            <motion.div key={i} variants={item} whileHover={{ scale: 1.02, y: -8 }} transition={{ duration: 0.3 }}>
              <GlassCard className="h-full flex flex-col">
                <Quote size={24} className="text-accent-primary/30 mb-4" />
                <p className="text-text-secondary text-sm leading-relaxed flex-1 mb-6">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-xs font-bold text-white">
                    {t.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">{t.name}</p>
                    <p className="text-xs text-text-secondary truncate">{t.role}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: t.stars }).map((_, j) => (
                      <Star key={j} size={12} className="text-accent-warning fill-accent-warning" />
                    ))}
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
