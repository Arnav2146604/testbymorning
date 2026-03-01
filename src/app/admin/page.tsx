"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface AdminStats {
  overview: {
    totalUsers: number;
    usersToday: number;
    usersThisWeek: number;
    usersThisMonth: number;
    totalScans: number;
    scansToday: number;
    totalTailored: number;
    tailoredToday: number;
    totalApplications: number;
    activeSubscriptions: number;
    mrr: number;
  };
  tiers: { FREE: number; SMART: number; INTELLIGENCE: number };
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    tier: string;
    createdAt: string;
    subscriptionStatus: string;
    scans: number;
    tailored: number;
  }>;
}

export default function AdminDashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.status === 403) {
        router.push("/dashboard");
        return;
      }
      if (!res.ok) throw new Error("Failed to load");
      setStats(await res.json());
    } catch (err) {
      setError("Failed to load admin stats");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center text-red-400">
        {error || "Access denied"}
      </div>
    );
  }

  const { overview, tiers, recentUsers } = stats;

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-slate-200">
      {/* Header */}
      <div className="border-b border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-1">hiredbymorning internal</p>
          </div>
          <a
            href="/dashboard"
            className="text-sm text-slate-400 hover:text-white transition"
          >
            ← Back to app
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Overview cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[
            { label: "Total Users", value: overview.totalUsers, color: "text-blue-400" },
            { label: "Users Today", value: overview.usersToday, color: "text-emerald-400" },
            { label: "This Week", value: overview.usersThisWeek, color: "text-purple-400" },
            { label: "Active Subs", value: overview.activeSubscriptions, color: "text-amber-400" },
            {
              label: "MRR",
              value: `₹${overview.mrr.toLocaleString("en-IN")}`,
              color: "text-emerald-400",
            },
            { label: "Total Scans", value: overview.totalScans, color: "text-cyan-400" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4"
            >
              <div className={`text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </div>
              <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Usage + Tier distribution */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Daily usage */}
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
            <h2 className="text-sm font-semibold text-slate-300 mb-4">
              Today&apos;s Activity
            </h2>
            <div className="space-y-3">
              {[
                { label: "New signups", today: overview.usersToday, total: overview.totalUsers },
                { label: "ATS scans", today: overview.scansToday, total: overview.totalScans },
                { label: "Resumes tailored", today: overview.tailoredToday, total: overview.totalTailored },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">{row.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-emerald-400">
                      +{row.today}
                    </span>
                    <span className="text-xs text-slate-500">
                      / {row.total} total
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tier distribution */}
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
            <h2 className="text-sm font-semibold text-slate-300 mb-4">
              Tier Distribution
            </h2>
            <div className="space-y-3">
              {[
                { tier: "FREE", count: tiers.FREE, color: "bg-slate-500", textColor: "text-slate-400" },
                { tier: "SMART", count: tiers.SMART, color: "bg-blue-500", textColor: "text-blue-400" },
                { tier: "INTELLIGENCE", count: tiers.INTELLIGENCE, color: "bg-emerald-500", textColor: "text-emerald-400" },
              ].map((t) => {
                const pct = overview.totalUsers > 0
                  ? Math.round((t.count / overview.totalUsers) * 100)
                  : 0;
                return (
                  <div key={t.tier}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className={t.textColor}>{t.tier}</span>
                      <span className="text-slate-500">
                        {t.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${t.color} rounded-full transition-all duration-700`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recent users */}
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-300">
              Recent Users
            </h2>
            <a
              href="/admin/users"
              className="text-xs text-blue-400 hover:underline"
            >
              View all →
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-white/[0.04]">
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Tier</th>
                  <th className="px-4 py-3 font-medium">Scans</th>
                  <th className="px-4 py-3 font-medium">Tailored</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-white/[0.03] hover:bg-white/[0.02] transition"
                  >
                    <td className="px-6 py-3">
                      <div className="font-medium text-slate-200">
                        {u.name || "—"}
                      </div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded ${
                          u.tier === "INTELLIGENCE"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : u.tier === "SMART"
                            ? "bg-blue-500/10 text-blue-400"
                            : "bg-slate-500/10 text-slate-400"
                        }`}
                      >
                        {u.tier}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{u.scans}</td>
                    <td className="px-4 py-3 text-slate-400">{u.tailored}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {new Date(u.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
