"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Target,
  Calendar,
  Briefcase,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";

interface AnalyticsData {
  overview: {
    totalApplications: number;
    responseRate: number;
    interviewRate: number;
    avgScoreImprovement: number;
    applicationsThisWeek: number;
    weekOverWeekChange: number;
  };
  scoreHistory: Array<{ date: string; score: number }>;
  applicationsByStatus: Record<string, number>;
  topSkillGaps: Array<{ skill: string; frequency: number }>;
  weeklyActivity: Array<{ week: string; scans: number; tailored: number; applied: number }>;
}

const container = { visible: { transition: { staggerChildren: 0.08 } } };
const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const res = await fetch("/api/analytics");
        if (res.ok) setData(await res.json());
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  const overviewCards = data
    ? [
        {
          label: "Applications",
          value: data.overview.totalApplications,
          icon: Briefcase,
          color: "text-accent-primary",
        },
        {
          label: "Response Rate",
          value: `${data.overview.responseRate}%`,
          icon: TrendingUp,
          color: "text-accent-success",
        },
        {
          label: "Interview Rate",
          value: `${data.overview.interviewRate}%`,
          icon: Target,
          color: "text-accent-secondary",
        },
        {
          label: "Avg Score Boost",
          value: `+${data.overview.avgScoreImprovement}`,
          icon: ArrowUpRight,
          color: "text-accent-warning",
        },
      ]
    : [];

  return (
    <motion.div initial="hidden" animate="visible" variants={container} className="space-y-8">
      <motion.div variants={item}>
        <h1 className="text-display-sm mb-1">Analytics</h1>
        <p className="text-text-secondary text-sm">
          Track your job search progress and insights
        </p>
      </motion.div>

      {/* Overview cards */}
      <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? [1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-white/[0.02] animate-pulse" />
            ))
          : overviewCards.map((card) => (
              <GlassCard key={card.label} className="text-center">
                <card.icon size={20} className={`${card.color} mx-auto mb-3`} />
                <p className="font-mono text-2xl font-bold text-text-primary">{card.value}</p>
                <p className="text-xs text-text-secondary mt-1">{card.label}</p>
              </GlassCard>
            ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score history chart placeholder */}
        <motion.div variants={item}>
          <GlassCard>
            <h2 className="text-h3 mb-4 flex items-center gap-2">
              <BarChart3 size={16} className="text-accent-primary" />
              Score Trend
            </h2>
            {loading ? (
              <div className="h-48 rounded-xl bg-white/[0.02] animate-pulse" />
            ) : data?.scoreHistory && data.scoreHistory.length > 0 ? (
              <div className="h-48 flex items-end gap-1 px-2">
                {data.scoreHistory.map((point, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t bg-gradient-to-t from-accent-primary/40 to-accent-primary/80 transition-all duration-500"
                      style={{ height: `${(point.score / 100) * 160}px` }}
                    />
                    <span className="text-[8px] text-text-secondary/40">{point.date}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-xs text-text-secondary/30">
                No data yet — scan some resumes to see your trend
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Application funnel */}
        <motion.div variants={item}>
          <GlassCard>
            <h2 className="text-h3 mb-4 flex items-center gap-2">
              <Target size={16} className="text-accent-secondary" />
              Application Funnel
            </h2>
            {loading ? (
              <div className="h-48 rounded-xl bg-white/[0.02] animate-pulse" />
            ) : data?.applicationsByStatus ? (
              <div className="space-y-3">
                {Object.entries(data.applicationsByStatus).map(([status, count], i) => {
                  const total = Object.values(data.applicationsByStatus).reduce((a, b) => a + b, 0);
                  const pct = total > 0 ? (count / total) * 100 : 0;
                  const colors = [
                    "bg-accent-primary",
                    "bg-accent-secondary",
                    "bg-accent-warning",
                    "bg-accent-success",
                    "bg-accent-danger",
                  ];
                  return (
                    <div key={status}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-text-secondary capitalize">{status.toLowerCase()}</span>
                        <span className="font-mono text-text-primary">{count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, delay: i * 0.1 }}
                          className={`h-full rounded-full ${colors[i % colors.length]}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-xs text-text-secondary/30">
                No applications tracked yet
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Top skill gaps */}
        <motion.div variants={item}>
          <GlassCard>
            <h2 className="text-h3 mb-4 flex items-center gap-2">
              <FileText size={16} className="text-accent-warning" />
              Top Skill Gaps
            </h2>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-8 rounded bg-white/[0.02] animate-pulse" />
                ))}
              </div>
            ) : data?.topSkillGaps && data.topSkillGaps.length > 0 ? (
              <div className="space-y-3">
                {data.topSkillGaps.map((gap, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-text-secondary flex-1">{gap.skill}</span>
                    <div className="w-24 h-2 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent-warning"
                        style={{ width: `${Math.min(gap.frequency * 20, 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-text-secondary/60 w-8 text-right">
                      {gap.frequency}×
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-text-secondary/30">
                Skill gaps appear after scanning with job descriptions
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Weekly activity */}
        <motion.div variants={item}>
          <GlassCard>
            <h2 className="text-h3 mb-4 flex items-center gap-2">
              <Calendar size={16} className="text-accent-success" />
              This Week
            </h2>
            {data?.overview ? (
              <div className="text-center py-4">
                <p className="font-mono text-4xl font-bold text-text-primary">
                  {data.overview.applicationsThisWeek}
                </p>
                <p className="text-xs text-text-secondary mt-1">applications submitted</p>
                <p
                  className={`text-xs mt-2 flex items-center justify-center gap-1 ${
                    data.overview.weekOverWeekChange >= 0 ? "text-accent-success" : "text-accent-danger"
                  }`}
                >
                  {data.overview.weekOverWeekChange >= 0 ? (
                    <ArrowUpRight size={12} />
                  ) : (
                    <ArrowDownRight size={12} />
                  )}
                  {Math.abs(data.overview.weekOverWeekChange)}% vs last week
                </p>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-text-secondary/30">
                Start tracking applications to see activity
              </div>
            )}
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}
