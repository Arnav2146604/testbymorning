"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  FileText,
  Calendar,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
} from "lucide-react";
import ScoreGauge from "@/components/ui/ScoreGauge";

interface Gap {
  category: string;
  severity: string;
  message: string;
}

interface ScanResult {
  id: string;
  overallScore: number;
  formatScore: number;
  keywordScore: number;
  impactScore: number;
  sectionScore: number;
  readabilityScore: number;
  gaps: Gap[];
  strengths: string[];
  jobDescription: string | null;
  resume: { fileName: string; fileType: string; fileSize: number };
  createdAt: string;
}

const categoryLabels: Record<string, string> = {
  format: "Formatting",
  keywords: "Keywords",
  impact: "Impact",
  sections: "Sections",
  readability: "Readability",
};

const severityConfig: Record<string, { icon: any; color: string; bg: string }> = {
  high: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/10" },
  medium: { icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/10" },
  low: { icon: Info, color: "text-blue-400", bg: "bg-blue-500/10" },
};

export default function ScanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (params.id) fetchScan();
  }, [params.id]);

  async function fetchScan() {
    try {
      const res = await fetch(`/api/scans/${params.id}`);
      if (!res.ok) {
        router.push("/dashboard/scan");
        return;
      }
      setScan(await res.json());
    } catch {
      router.push("/dashboard/scan");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this scan? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await fetch(`/api/scans/${params.id}`, { method: "DELETE" });
      router.push("/dashboard/scan");
    } catch {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!scan) return null;

  const scoreBreakdown = [
    { label: "Format", score: scan.formatScore, key: "format" },
    { label: "Keywords", score: scan.keywordScore, key: "keywords" },
    { label: "Impact", score: scan.impactScore, key: "impact" },
    { label: "Sections", score: scan.sectionScore, key: "sections" },
    { label: "Readability", score: scan.readabilityScore, key: "readability" },
  ];

  const grade =
    scan.overallScore >= 90 ? "A+" :
    scan.overallScore >= 80 ? "A" :
    scan.overallScore >= 70 ? "B" :
    scan.overallScore >= 60 ? "C" :
    scan.overallScore >= 50 ? "D" : "F";

  const gradeColor =
    scan.overallScore >= 80 ? "text-emerald-400" :
    scan.overallScore >= 60 ? "text-blue-400" :
    scan.overallScore >= 50 ? "text-amber-400" : "text-red-400";

  const gapsByCategory = scan.gaps.reduce<Record<string, Gap[]>>((acc, gap) => {
    const cat = gap.category || "other";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(gap);
    return acc;
  }, {});

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/scan"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition text-slate-400"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Scan Results</h1>
            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <FileText className="w-3 h-3" />
                {scan.resume.fileName}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(scan.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="p-2 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition"
          title="Delete scan"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Score hero */}
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-8 flex flex-col md:flex-row items-center gap-8">
        <ScoreGauge score={scan.overallScore} size={180} />
        <div className="flex-1 text-center md:text-left">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <span className={`text-4xl font-black ${gradeColor}`}>{grade}</span>
            <span className="text-sm text-slate-500">Grade</span>
          </div>
          <p className="text-sm text-slate-400 mt-2 max-w-md">
            {scan.overallScore >= 85
              ? "Excellent! Your resume is highly optimized for ATS systems. Minor tweaks can push it to perfection."
              : scan.overallScore >= 70
              ? "Good score. Your resume passes most ATS filters but has room for improvement in a few areas."
              : scan.overallScore >= 50
              ? "Average. Your resume needs work to reliably pass ATS screening at top companies."
              : "Below average. Significant changes are needed to pass ATS filters. Consider using our AI tailoring."}
          </p>
          {scan.overallScore < 85 && (
            <Link
              href="/dashboard/tailor"
              className="inline-block mt-4 px-5 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg text-sm font-semibold hover:opacity-90 transition"
            >
              Tailor with AI →
            </Link>
          )}
        </div>
      </div>

      {/* Score breakdown */}
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
        <h2 className="text-sm font-semibold text-slate-200 mb-5">Score Breakdown</h2>
        <div className="space-y-4">
          {scoreBreakdown.map((item, i) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm text-slate-300">{item.label}</span>
                <span
                  className={`text-sm font-bold ${
                    item.score >= 80 ? "text-emerald-400" :
                    item.score >= 60 ? "text-blue-400" :
                    item.score >= 40 ? "text-amber-400" : "text-red-400"
                  }`}
                >
                  {item.score}/100
                </span>
              </div>
              <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.score}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    item.score >= 80
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                      : item.score >= 60
                      ? "bg-gradient-to-r from-blue-500 to-blue-400"
                      : item.score >= 40
                      ? "bg-gradient-to-r from-amber-500 to-amber-400"
                      : "bg-gradient-to-r from-red-500 to-red-400"
                  }`}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Gaps */}
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-200 mb-4">
            Issues Found ({scan.gaps.length})
          </h2>
          {scan.gaps.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              No issues found — great job!
            </p>
          ) : (
            <div className="space-y-4">
              {Object.entries(gapsByCategory).map(([category, gaps]) => (
                <div key={category}>
                  <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
                    {categoryLabels[category] || category}
                  </h3>
                  <div className="space-y-2">
                    {gaps.map((gap, i) => {
                      const config = severityConfig[gap.severity] || severityConfig.low;
                      const Icon = config.icon;
                      return (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.05 }}
                          className={`flex items-start gap-2.5 p-2.5 rounded-lg ${config.bg}`}
                        >
                          <Icon className={`w-4 h-4 ${config.color} mt-0.5 flex-shrink-0`} />
                          <span className="text-xs text-slate-300 leading-relaxed">
                            {gap.message}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Strengths */}
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-200 mb-4">
            Strengths ({scan.strengths.length})
          </h2>
          {scan.strengths.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              Upload with a job description for targeted feedback
            </p>
          ) : (
            <div className="space-y-2">
              {scan.strengths.map((strength, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-2.5 p-2.5 rounded-lg bg-emerald-500/10"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <span className="text-xs text-slate-300 leading-relaxed">
                    {strength}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* JD context */}
      {scan.jobDescription && (
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-200 mb-3">
            Scanned Against Job Description
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed line-clamp-6 whitespace-pre-line">
            {scan.jobDescription}
          </p>
        </div>
      )}
    </div>
  );
}
