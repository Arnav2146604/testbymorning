"use client";

import { motion } from "framer-motion";
import { useScrollProgress } from "@/hooks/useScrollAnimation";

export default function ScrollProgress() {
  const progress = useScrollProgress();

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-primary via-accent-secondary to-accent-primary z-50"
      style={{ scaleX: progress / 100, transformOrigin: "left" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
    />
  );
}
