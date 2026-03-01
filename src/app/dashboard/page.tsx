"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ScanLine,
  Wand2,
  FileText,
  Briefcase,
  TrendingUp,
  ArrowRight,
  Clock,
  Target,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import ScoreGauge from "@/components/ui/ScoreGauge";
import Button from "@/components/ui/Button";

const container = { visible: { transition: { staggerChildren: 0.08 } } };
const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

interface DashboardStats {
  totalScans: number;
  averageScore: number;
  tailoredResumes: number;
  activeApplications: number;
  recentScans: Array<{
    id: string;
    fileName: string;
    overallScore: number;
    createdAt: string;
  }>;
}

export default function DashboardOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/dashboard/stats");
        if (res.ok) {
          setStats(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch stats:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const quickActions = [
    {
      label: "Scan Resume",
      description: "Check your ATS score",
      icon: ScanLine,
      href: "/dashboard/scan",
      color: "text-accent-primary",
      bg: "bg-accent-primary/10",
    },
    {
      label: "Tailor Resume",
      description: "Optimize for a job",
      icon: Wand2,
      href: "/dashboard/tailor",
      color: "text-accent-secondary",
      bg: "bg-accent-secondary/10",
    },
    {
      label: "Browse Jobs",
      description: "Find matching roles",
      icon: Briefcase,
      href: "/dashboard/jobs",
      color: "text-accent-success",
      bg: "bg-accent-success/10",
    },
  ];

  const statCards = [
    {
      label: "Total Scans",
      value: stats?.totalScans || 0,
      icon: ScanLine,
      color: "text-accent-primary",
    },
    {
      label: "Avg. Score",
      value: stats?.averageScore || 0,
      icon: Target,
      color: "text-accent-success",
      suffix: "/100",
    },
    {
      label: "Resumes Tailored",
      value: stats?.tailoredResumes || 0,
      icon: FileText,
      color: "text-accent-secondary",
    },
    {
      label: "Active Applications",
      value: stats?.activeApplications || 0,
      icon: TrendingUp,
      color: "text-accent-warning",
    },
  ];

  return (
    <motion.div initial="hidden" animate="visible" variants={container} className="space-y-8">
      {/* Header */}
      <motion.div variants={item}>
        <h1 className="text-display-sm mb-1">Dashboard</h1>
        <p className="text-text-secondary text-sm">Your job search command center</p>
      </motion.div>

      {/* Quick actions */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {quickActions.map((action) => (
          <Link key={action.href} href={action.href}>
            <GlassCard className="flex items-center gap-4 hover:bg-white/[0.04] transition-colors cursor-pointer group">
              <div className={`w-12 h-12 rounded-xl ${action.bg} flex items-center justify-center flex-shrink-0`}>
                <action.icon size={22} className={action.color} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary">{action.label}</p>
                <p className="text-xs text-text-secondary">{action.description}</p>
              </div>
              <ArrowRight size={16} className="text-text-secondary group-hover:text-text-primary group-hover:translate-x-1 transition-all" />
            </GlassCard>
          </Link>
        ))}
      </motion.div>

      {/* Stats grid */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <GlassCard key={stat.label} className="text-center">
            <stat.icon size={20} className={`${stat.color} mx-auto mb-3`} />
            <p className="font-mono text-2xl font-bold text-text-primary">
              {loading ? "—" : stat.value}
              {stat.suffix && <span className="text-sm text-text-secondary">{stat.suffix}</span>}
            </p>
            <p className="text-xs text-text-secondary mt-1">{stat.label}</p>
          </GlassCard>
        ))}
      </motion.div>

      {/* Recent scans + Score gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={item} className="lg:col-span-2">
          <GlassCard>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-h3">Recent Scans</h2>
              <Link href="/dashboard/scan" className="text-xs text-accent-primary hover:text-accent-primary/80 transition-colors">
                View all →
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 rounded-xl bg-white/[0.03] animate-pulse" />
                ))}
              </div>
            ) : stats?.recentScans && stats.recentScans.length > 0 ? (
              <div className="space-y-3">
                {stats.recentScans.map((scan) => (
                  <div
                    key={scan.id}
                    className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
                  >
                    <FileText size={18} className="text-text-secondary flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{scan.fileName}</p>
                      <p className="text-xs text-text-secondary flex items-center gap-1">
                        <Clock size={10} />
                        {new Date(scan.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <div
                      className={`font-mono text-lg font-bold ${
                        scan.overallScore >= 80
                          ? "text-accent-success"
                          : scan.overallScore >= 60
                            ? "text-accent-warning"
                            : "text-accent-danger"
                      }`}
                    >
                      {scan.overallScore}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <ScanLine size={32} className="text-text-secondary/30 mx-auto mb-3" />
                <p className="text-sm text-text-secondary mb-4">No scans yet</p>
                <Link href="/dashboard/scan">
                  <Button variant="glass" size="sm">
                    Scan your first resume
                  </Button>
                </Link>
              </div>
            )}
          </GlassCard>
        </motion.div>

        <motion.div variants={item}>
          <GlassCard className="flex flex-col items-center justify-center h-full">
            <p className="text-xs text-text-secondary mb-4">Latest Score</p>
            <ScoreGauge
              score={stats?.averageScore || 0}
              size={160}
              animated={!loading}
            />
            <p className="text-xs text-text-secondary mt-4">
              {stats && stats.averageScore >= 80
                ? "Your resume is ATS-ready!"
                : stats && stats.averageScore >= 60
                  ? "Room for improvement"
                  : "Upload a resume to start"}
            </p>
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}
