"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Zap } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06]"
      style={{ background: "rgba(10, 10, 15, 0.8)", backdropFilter: "blur(20px)" }}
    >
      <div className="section-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-hero flex items-center justify-center">
              <Zap size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-text-primary">
              hired<span className="gradient-text">bymorning</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-text-secondary hover:text-text-primary transition-colors text-sm">
              Features
            </Link>
            <Link href="#pricing" className="text-text-secondary hover:text-text-primary transition-colors text-sm">
              Pricing
            </Link>
            <Link href="#faq" className="text-text-secondary hover:text-text-primary transition-colors text-sm">
              FAQ
            </Link>
          </div>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button variant="primary" size="sm">Get Started Free</Button>
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 text-text-secondary"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden border-t border-white/[0.06] py-4 space-y-3">
            <Link href="#features" className="block px-4 py-2 text-text-secondary hover:text-text-primary">Features</Link>
            <Link href="#pricing" className="block px-4 py-2 text-text-secondary hover:text-text-primary">Pricing</Link>
            <Link href="#faq" className="block px-4 py-2 text-text-secondary hover:text-text-primary">FAQ</Link>
            <div className="flex gap-3 px-4 pt-2">
              <Link href="/login"><Button variant="glass" size="sm">Log in</Button></Link>
              <Link href="/signup"><Button variant="primary" size="sm">Get Started Free</Button></Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
