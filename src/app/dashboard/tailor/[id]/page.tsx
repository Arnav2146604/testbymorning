"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Download,
  Trash2,
  FileText,
  Calendar,
  TrendingUp,
  Sparkles,
  Target,
  Copy,
  Check,
} from "lucide-react";

interface TailoredResult {
  id: string;
  targetRole: string | null;
  targetCompany: string | null;
  jobDescription: string;
  tailoredContent: any;
  changesSummary: any;
  atsScoreBefore: number | null;
  atsScoreAfter: number | null;
  resume: { fileName: string; fileType: string | null };
  createdAt: string;
}

export default function TailoredDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [result, setResult] = useState<TailoredResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (params.id) fetchResult();
  }, [params.id]);

  async function fetchResult() {
    try {
      const res = await fetch(`/api/tailor/${params.id}`);
      if (!res.ok) {
        router.push("/dashboard/tailor");
        return;
      }
      setResult(await res.json());
    } catch {
      router.push("/dashboard/tailor");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload(format: "pdf" | "html" | "json") {
    setDownloading(true);
    try {
      const res = await fetch(`/api/tailor/${params.id}/download?format=${format}`);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tailored-resume.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Download failed. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this tailored resume?")) return;
    setDeleting(true);
    try {
      await fetch(`/api/tailor/${params.id}`, { method: "DELETE" });
      router.push("/dashboard/tailor");
    } catch {
      setDeleting(false);
    }
  }

  function copyContent() {
    if (!result?.tailoredContent) return;
    const text =
      typeof result.tailoredContent === "string"
        ? result.tailoredContent
        : JSON.stringify(result.tailoredContent, null, 2);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!result) return null;

  const improvement =
    result.atsScoreBefore && result.atsScoreAfter
      ? result.atsScoreAfter - result.atsScoreBefore
      : null;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/tailor"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition text-slate-400"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Tailored Resume</h1>
            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <FileText className="w-3 h-3" />
                {result.resume.fileName}
              </span>
              {result.targetCompany && (
                <span className="flex items-center gap-1">
                  <Target className="w-3 h-3" />
                  {result.targetCompany}
                  {result.targetRole && ` — ${result.targetRole}`}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(result.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="p-2 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Score improvement hero */}
      {result.atsScoreBefore != null && result.atsScoreAfter != null && (
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              {/* Before */}
              <div className="text-center">
                <p className="text-xs text-slate-500 mb-1">Before</p>
                <p className="text-3xl font-black text-slate-400">
                  {result.atsScoreBefore}
                </p>
              </div>

              {/* Arrow */}
              <div className="flex flex-col items-center">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                {improvement != null && improvement > 0 && (
                  <span className="text-xs font-bold text-emerald-400 mt-1">
                    +{improvement}
                  </span>
                )}
              </div>

              {/* After */}
              <div className="text-center">
                <p className="text-xs text-slate-500 mb-1">After</p>
                <p
                  className={`text-3xl font-black ${
                    result.atsScoreAfter >= 85
                      ? "text-emerald-400"
                      : result.atsScoreAfter >= 70
                      ? "text-blue-400"
                      : "text-amber-400"
                  }`}
                >
                  {result.atsScoreAfter}
                </p>
              </div>
            </div>

            {/* Download buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => handleDownload("pdf")}
                disabled={downloading}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition"
              >
                <Download className="w-4 h-4" />
                {downloading ? "..." : "PDF"}
              </button>
              <button
                onClick={() => handleDownload("html")}
                disabled={downloading}
                className="flex items-center gap-1.5 px-3 py-2 bg-white/5 text-slate-300 rounded-lg text-xs hover:bg-white/10 transition"
              >
                HTML
              </button>
              <button
                onClick={copyContent}
                className="flex items-center gap-1.5 px-3 py-2 bg-white/5 text-slate-300 rounded-lg text-xs hover:bg-white/10 transition"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Changes summary */}
      {result.changesSummary && (
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            What Was Changed
          </h2>
          <div className="space-y-3">
            {Array.isArray(result.changesSummary) ? (
              result.changesSummary.map((change: any, i: number) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10"
                >
                  <div className="w-5 h-5 bg-emerald-500/20 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[10px] font-bold text-emerald-400">
                      {i + 1}
                    </span>
                  </div>
                  <div>
                    {change.section && (
                      <span className="text-[10px] uppercase tracking-wider text-emerald-400/60 block mb-0.5">
                        {change.section}
                      </span>
                    )}
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {typeof change === "string" ? change : change.description || change.change || JSON.stringify(change)}
                    </p>
                  </div>
                </motion.div>
              ))
            ) : typeof result.changesSummary === "object" ? (
              Object.entries(result.changesSummary).map(([key, value]: [string, any], i) => (
                <div key={key} className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 block mb-1">
                    {key}
                  </span>
                  <p className="text-xs text-slate-300">
                    {typeof value === "string" ? value : JSON.stringify(value)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">{String(result.changesSummary)}</p>
            )}
          </div>
        </div>
      )}

      {/* Tailored content preview */}
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
        <h2 className="text-sm font-semibold text-slate-200 mb-4">
          Tailored Content Preview
        </h2>
        <div className="bg-white/[0.02] border border-white/[0.04] rounded-lg p-5 max-h-[500px] overflow-y-auto">
          {typeof result.tailoredContent === "string" ? (
            <pre className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
              {result.tailoredContent}
            </pre>
          ) : (
            <pre className="text-xs text-slate-400 leading-relaxed whitespace-pre-wrap font-mono">
              {JSON.stringify(result.tailoredContent, null, 2)}
            </pre>
          )}
        </div>
      </div>

      {/* Job description context */}
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
        <h2 className="text-sm font-semibold text-slate-200 mb-3">
          Tailored For This Job Description
        </h2>
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-8 whitespace-pre-line">
          {result.jobDescription}
        </p>
      </div>
    </div>
  );
}
