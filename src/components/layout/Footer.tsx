"use client";

import Link from "next/link";
import { Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-16">
      <div className="section-container">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-hero flex items-center justify-center">
                <Zap size={18} className="text-white" />
              </div>
              <span className="text-lg font-bold">
                hired<span className="gradient-text">bymorning</span>
              </span>
            </div>
            <p className="text-text-secondary text-sm leading-relaxed">
              AI-powered resume optimization and job search intelligence. Land interviews, not rejection emails.
            </p>
            <p className="text-text-tertiary text-xs mt-4">Made in India 🇮🇳</p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-caption uppercase text-text-secondary mb-4">Product</h4>
            <div className="space-y-3">
              <Link href="#features" className="block text-sm text-text-secondary hover:text-text-primary transition-colors">ATS Scanner</Link>
              <Link href="#features" className="block text-sm text-text-secondary hover:text-text-primary transition-colors">Smart Tailoring</Link>
              <Link href="#features" className="block text-sm text-text-secondary hover:text-text-primary transition-colors">Job Intelligence</Link>
              <Link href="#pricing" className="block text-sm text-text-secondary hover:text-text-primary transition-colors">Pricing</Link>
            </div>
          </div>

          <div>
            <h4 className="text-caption uppercase text-text-secondary mb-4">Company</h4>
            <div className="space-y-3">
              <Link href="/blog" className="block text-sm text-text-secondary hover:text-text-primary transition-colors">Blog</Link>
              <Link href="/privacy" className="block text-sm text-text-secondary hover:text-text-primary transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="block text-sm text-text-secondary hover:text-text-primary transition-colors">Terms of Service</Link>
            </div>
          </div>

          <div>
            <h4 className="text-caption uppercase text-text-secondary mb-4">Support</h4>
            <div className="space-y-3">
              <Link href="mailto:support@hiredbymorning.com" className="block text-sm text-text-secondary hover:text-text-primary transition-colors">Contact Us</Link>
              <Link href="#faq" className="block text-sm text-text-secondary hover:text-text-primary transition-colors">FAQ</Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.06] mt-12 pt-8 text-center">
          <p className="text-text-tertiary text-sm">
            © {new Date().getFullYear()} Hiredbymorning. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
