"use client";

import { motion } from "framer-motion";

// ============== Progress Bar ==============

interface ProgressBarProps {
  value: number; // 0-100
  label?: string;
  showValue?: boolean;
  size?: "sm" | "md" | "lg";
  color?: "blue" | "emerald" | "amber" | "red" | "auto";
}

export function ProgressBar({
  value,
  label,
  showValue = true,
  size = "md",
  color = "auto",
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  const resolvedColor =
    color === "auto"
      ? clamped >= 80
        ? "emerald"
        : clamped >= 60
        ? "blue"
        : clamped >= 40
        ? "amber"
        : "red"
      : color;

  const barColors = {
    blue: "from-blue-500 to-blue-400",
    emerald: "from-emerald-500 to-emerald-400",
    amber: "from-amber-500 to-amber-400",
    red: "from-red-500 to-red-400",
  };

  const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };

  return (
    <div>
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && (
            <span className="text-sm text-slate-300">{label}</span>
          )}
          {showValue && (
            <span className="text-sm font-bold text-slate-300">
              {Math.round(clamped)}%
            </span>
          )}
        </div>
      )}
      <div
        className={`w-full ${heights[size]} bg-white/5 rounded-full overflow-hidden`}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full bg-gradient-to-r ${barColors[resolvedColor]}`}
        />
      </div>
    </div>
  );
}

// ============== Skeleton Loader ==============

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-white/[0.06] rounded ${className}`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5 space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-4">
      <Skeleton className="w-10 h-10 rounded-lg" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3.5 w-1/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="w-16 h-8 rounded-lg" />
    </div>
  );
}

// ============== Empty State ==============

interface EmptyStateProps {
  icon: React.ElementType;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center py-16 px-4">
      <div className="w-14 h-14 bg-white/[0.04] rounded-2xl flex items-center justify-center mx-auto mb-4">
        <Icon className="w-7 h-7 text-slate-600" />
      </div>
      <p className="text-sm font-medium text-slate-400">{title}</p>
      {description && (
        <p className="text-xs text-slate-600 mt-1.5 max-w-xs mx-auto">
          {description}
        </p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 px-5 py-2 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-500/30 transition"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// ============== Stat Card ==============

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ElementType;
  trend?: { value: number; label: string };
}

export function StatCard({ label, value, subtitle, icon: Icon, trend }: StatCardProps) {
  return (
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-slate-500 uppercase tracking-wider">
          {label}
        </span>
        {Icon && <Icon className="w-4 h-4 text-slate-600" />}
      </div>
      <p className="text-2xl font-bold text-slate-100">{value}</p>
      {subtitle && (
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      )}
      {trend && (
        <p
          className={`text-xs mt-1.5 ${
            trend.value >= 0 ? "text-emerald-400" : "text-red-400"
          }`}
        >
          {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}% {trend.label}
        </p>
      )}
    </div>
  );
}
