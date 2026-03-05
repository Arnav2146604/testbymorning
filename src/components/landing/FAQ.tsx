"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const container = { visible: { transition: { staggerChildren: 0.08 } } };
const item = {
  hidden: { opacity: 0, y: 20, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }
  },
};

const faqs = [
  {
    q: "How does the ATS score work?",
    a: "Our engine analyzes your resume across 5 dimensions: formatting (20%), keyword optimization (25%), impact & quantification (25%), section completeness (15%), and readability (15%). Each dimension is scored 0–100, then combined into a weighted overall score. A score above 80 means your resume will pass most ATS systems.",
  },
  {
    q: "Will AI make up fake experience on my resume?",
    a: "Never. Our AI only reframes and optimizes your existing experience using the exact terminology from the job description. It rewrites bullets for better impact and keyword alignment, but it will never fabricate skills, experiences, or achievements you don't have.",
  },
  {
    q: "Can I use the free tier without a credit card?",
    a: "Absolutely. The ATS Scanner tier is completely free — no credit card, no trial period, no strings attached. You get 3 resume scans per day with full ATS scoring and gap analysis.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major Indian payment methods through Razorpay — UPI, debit/credit cards (Visa, Mastercard, Rupay), net banking, and popular wallets like Paytm and PhonePe. All prices are in INR.",
  },
  {
    q: "Can I cancel my subscription anytime?",
    a: "Yes. You can cancel your subscription at any time from your dashboard. You'll continue to have access to your paid tier until the end of your current billing cycle. No cancellation fees, no questions asked.",
  },
  {
    q: "How is this different from other resume builders?",
    a: "We don't build resumes from templates — we optimize YOUR resume for specific jobs. Our ATS engine reverse-engineers what hiring software looks for, and our AI tailors your existing content to match each job description. Plus, the Job Intelligence tier gives you a full job search command center with tracking, analytics, and a Chrome extension.",
  },
  {
    q: "Is my data secure?",
    a: "Yes. All resumes are encrypted at rest (AES-256) and in transit (TLS 1.3). We never share your data with third parties. You can delete all your data permanently from your account settings at any time.",
  },
  {
    q: "What file formats are supported?",
    a: "We support PDF and DOCX files up to 5MB. For best results, we recommend uploading your resume as a PDF to preserve formatting.",
  },
];

function FAQItem({ faq, isOpen, onToggle }: { faq: typeof faqs[0]; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="glass-card rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-white/[0.02] transition-colors"
      >
        <span className="text-sm font-medium text-text-primary pr-4">{faq.q}</span>
        <ChevronDown
          size={18}
          className={`text-text-secondary flex-shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <div className="px-5 pb-5 text-sm text-text-secondary leading-relaxed border-t border-white/[0.06] pt-4">
              {faq.a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24">
      <div className="section-container max-w-3xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="text-center mb-16"
        >
          <motion.p variants={item} className="text-caption uppercase text-accent-primary mb-3">
            FAQ
          </motion.p>
          <motion.h2 variants={item} className="text-display-lg">
            Got <span className="gradient-text">questions?</span>
          </motion.h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={container}
          className="space-y-3"
        >
          {faqs.map((faq, i) => (
            <motion.div key={i} variants={item}>
              <FAQItem
                faq={faq}
                isOpen={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? null : i)}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
