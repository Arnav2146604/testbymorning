"use client";

import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "glass" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children: React.ReactNode;
}

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const variants = {
    primary: "btn-primary",
    glass: "btn-glass",
    danger: "bg-accent-danger/20 border border-accent-danger/30 text-accent-danger hover:bg-accent-danger/30 rounded-xl transition-all cursor-pointer",
    ghost: "bg-transparent text-text-secondary hover:text-text-primary hover:bg-white/5 rounded-xl transition-all cursor-pointer",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  return (
    <button
      className={cn(
        variants[variant],
        sizes[size],
        "inline-flex items-center justify-center gap-2 font-semibold",
        (disabled || loading) && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
