"use client";

import { motion } from "framer-motion";

export function CitySkyline({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute pointer-events-none opacity-[0.04] ${className}`}>
      <motion.svg
        width="600"
        height="300"
        viewBox="0 0 600 300"
        fill="none"
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Buildings */}
        <rect x="20" y="120" width="40" height="180" stroke="currentColor" strokeWidth="0.5" className="text-white" />
        <rect x="25" y="130" width="8" height="8" stroke="currentColor" strokeWidth="0.3" className="text-accent-primary" />
        <rect x="37" y="130" width="8" height="8" stroke="currentColor" strokeWidth="0.3" className="text-accent-primary" />
        <rect x="25" y="145" width="8" height="8" stroke="currentColor" strokeWidth="0.3" className="text-accent-primary" />
        <rect x="37" y="145" width="8" height="8" stroke="currentColor" strokeWidth="0.3" className="text-accent-primary" />

        <rect x="80" y="80" width="55" height="220" stroke="currentColor" strokeWidth="0.5" className="text-white" />
        <rect x="85" y="90" width="6" height="6" stroke="currentColor" strokeWidth="0.3" className="text-accent-primary" />
        <rect x="95" y="90" width="6" height="6" stroke="currentColor" strokeWidth="0.3" className="text-accent-primary" />
        <rect x="105" y="90" width="6" height="6" stroke="currentColor" strokeWidth="0.3" className="text-accent-primary" />

        <rect x="155" y="140" width="35" height="160" stroke="currentColor" strokeWidth="0.5" className="text-white" />

        <rect x="210" y="60" width="50" height="240" stroke="currentColor" strokeWidth="0.5" className="text-white" />
        <line x1="210" y1="60" x2="235" y2="30" stroke="currentColor" strokeWidth="0.5" className="text-white" />
        <line x1="260" y1="60" x2="235" y2="30" stroke="currentColor" strokeWidth="0.5" className="text-white" />

        <rect x="280" y="100" width="45" height="200" stroke="currentColor" strokeWidth="0.5" className="text-white" />

        <rect x="345" y="50" width="60" height="250" stroke="currentColor" strokeWidth="0.5" className="text-white" />
        <rect x="355" y="55" width="8" height="8" stroke="currentColor" strokeWidth="0.3" className="text-accent-secondary" />
        <rect x="368" y="55" width="8" height="8" stroke="currentColor" strokeWidth="0.3" className="text-accent-secondary" />

        <rect x="425" y="130" width="40" height="170" stroke="currentColor" strokeWidth="0.5" className="text-white" />

        <rect x="485" y="90" width="50" height="210" stroke="currentColor" strokeWidth="0.5" className="text-white" />

        <rect x="555" y="150" width="35" height="150" stroke="currentColor" strokeWidth="0.5" className="text-white" />

        {/* Ground line */}
        <line x1="0" y1="300" x2="600" y2="300" stroke="currentColor" strokeWidth="0.5" className="text-white" />
      </motion.svg>
    </div>
  );
}
