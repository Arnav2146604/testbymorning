"use client";

import { motion } from "framer-motion";

export function CodeBlocks({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute pointer-events-none opacity-[0.04] ${className}`}>
      <motion.svg
        width="400"
        height="300"
        viewBox="0 0 400 300"
        fill="none"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Code lines - abstract representation */}
        <rect x="20" y="20" width="120" height="8" rx="2" fill="currentColor" className="text-accent-primary" opacity="0.4" />
        <rect x="30" y="38" width="80" height="6" rx="2" fill="currentColor" className="text-white" opacity="0.3" />
        <rect x="30" y="52" width="140" height="6" rx="2" fill="currentColor" className="text-white" opacity="0.2" />
        <rect x="30" y="66" width="60" height="6" rx="2" fill="currentColor" className="text-accent-secondary" opacity="0.3" />
        <rect x="40" y="80" width="100" height="6" rx="2" fill="currentColor" className="text-white" opacity="0.2" />
        <rect x="40" y="94" width="70" height="6" rx="2" fill="currentColor" className="text-white" opacity="0.25" />
        <rect x="30" y="108" width="40" height="6" rx="2" fill="currentColor" className="text-accent-primary" opacity="0.3" />
        <rect x="20" y="122" width="30" height="6" rx="2" fill="currentColor" className="text-white" opacity="0.2" />

        {/* Second block */}
        <rect x="220" y="60" width="100" height="8" rx="2" fill="currentColor" className="text-accent-secondary" opacity="0.4" />
        <rect x="230" y="78" width="130" height="6" rx="2" fill="currentColor" className="text-white" opacity="0.2" />
        <rect x="230" y="92" width="90" height="6" rx="2" fill="currentColor" className="text-white" opacity="0.25" />
        <rect x="240" y="106" width="110" height="6" rx="2" fill="currentColor" className="text-accent-primary" opacity="0.3" />
        <rect x="240" y="120" width="60" height="6" rx="2" fill="currentColor" className="text-white" opacity="0.2" />
        <rect x="230" y="134" width="80" height="6" rx="2" fill="currentColor" className="text-white" opacity="0.2" />

        {/* Curly braces */}
        <text x="10" y="28" fontSize="14" fill="currentColor" className="text-accent-primary" opacity="0.5" fontFamily="monospace">{"{"}</text>
        <text x="10" y="130" fontSize="14" fill="currentColor" className="text-accent-primary" opacity="0.5" fontFamily="monospace">{"}"}</text>
        <text x="210" y="68" fontSize="14" fill="currentColor" className="text-accent-secondary" opacity="0.5" fontFamily="monospace">{"{"}</text>
        <text x="210" y="142" fontSize="14" fill="currentColor" className="text-accent-secondary" opacity="0.5" fontFamily="monospace">{"}"}</text>

        {/* Terminal dots */}
        <circle cx="30" cy="180" r="4" fill="currentColor" className="text-red-500" opacity="0.4" />
        <circle cx="45" cy="180" r="4" fill="currentColor" className="text-yellow-500" opacity="0.4" />
        <circle cx="60" cy="180" r="4" fill="currentColor" className="text-green-500" opacity="0.4" />
        <rect x="20" y="190" width="160" height="90" rx="4" stroke="currentColor" strokeWidth="0.5" className="text-white" opacity="0.3" />
        <rect x="30" y="205" width="80" height="5" rx="1" fill="currentColor" className="text-green-500" opacity="0.3" />
        <rect x="30" y="218" width="120" height="5" rx="1" fill="currentColor" className="text-white" opacity="0.2" />
        <rect x="30" y="231" width="60" height="5" rx="1" fill="currentColor" className="text-white" opacity="0.2" />
        <rect x="30" y="244" width="90" height="5" rx="1" fill="currentColor" className="text-accent-primary" opacity="0.25" />
      </motion.svg>
    </div>
  );
}
