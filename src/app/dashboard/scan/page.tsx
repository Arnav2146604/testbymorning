"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ScanLine,
  FileText,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Lock,
  Zap,
  ArrowUpCircle,
  Download,
  Brain,
  Target,
  Shield,
  Lightbulb,
  TrendingUp,
  Clock,
  Tag,
  BarChart2,
  User,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import DropZone from "@/components/ui/DropZone";
import ScoreGauge from "@/components/ui/ScoreGauge";

interface CriticalFix {
  issue: string;
  fix: string;
  impact: string;
  priority: "high" | "medium" | "low";
  category: string;
}

interface QuickWin {
  action: string;
  timeEstimate: string;
  impact: string;
}

interface AIAnalysis {
  trueScore: number;
  writingQualityScore: number;
  careerLevel: string;
  industryAlignment: string[];
  insights: string[];
  criticalFixes: CriticalFix[];
  quickWins: QuickWin[];
  keyStrengths: string[];
  atsRiskFactors: string[];
  aiSectionFeedback: Record<string, { score: number; feedback: string }>;
  matchAnalysis: string | null;
  jobMatchScore: number | null;
  missingJobKeywords: string[];
  tailoringTips: string[];
  enhancementPotential: number;
}

interface ScanResult {
  id: string;
  resumeId: string;
  overallScore: number;
  grade: string;
  isATSFriendly: boolean;
  formatScore: number;
  keywordScore: number;
  impactScore: number;
  sectionScore: number;
  readabilityScore: number;
  gaps: {
    critical?: Array<{ description: string; suggestion: string }>;
    important?: Array<{ description: string; suggestion: string }>;
    minor?: Array<{ description: string; suggestion: string }>;
  };
  strengths: string[];
  isPremium: boolean;
  aiAnalysis?: AIAnalysis;
  premiumTeaser?: { message: string; blurredScore: number };
}

const scoreLabels: Record<string, { label: string; color: string }> = {
  formatScore: { label: "Formatting", color: "bg-blue-500" },
  keywordScore: { label: "Keywords", color: "bg-purple-500" },
  impactScore: { label: "Impact", color: "bg-green-500" },
  sectionScore: { label: "Sections", color: "bg-yellow-500" },
  readabilityScore: { label: "Readability", color: "bg-pink-500" },
};

function getScoreColor(score: number) {
  if (score >= 80) return "text-green-400";
  if (score >= 60) return "text-yellow-400";
  return "text-red-400";
}

function getScoreBg(score: number) {
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-yellow-500";
  return "bg-red-500";
}

function getPriorityColor(priority: string) {
  if (priority === "high") return "border-l-red-500/70 bg-red-500/5";
  if (priority === "medium") return "border-l-yellow-500/70 bg-yellow-500/5";
  return "border-l-blue-500/40 bg-blue-500/5";
}

function getPriorityBadge(priority: string) {
  if (priority === "high") return "text-red-400 bg-red-500/10 border-red-500/20";
  if (priority === "medium") return "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
  return "text-blue-400 bg-blue-500/10 border-blue-500/20";
}

export default function ScanPage() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState("");
  const [enhancing, setEnhancing] = useState(false);
  const [enhancedText, setEnhancedText] = useState<string | null>(null);
  const [enhanceError, setEnhanceError] = useState("");
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const handleFileAccepted = useCallback((acceptedFile: File) => {
    setFile(acceptedFile);
    setResult(null);
    setError("");
    setEnhancedText(null);
  }, []);

  async function handleScan() {
    if (!file) return;
    setScanning(true);
    setError("");
    setEnhancedText(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      if (jobDescription.trim()) {
        formData.append("jobDescription", jobDescription);
      }

      const res = await fetch("/api/scans", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        let errorMessage = "Scan failed";
        try {
          const data = await res.json();
          errorMessage = data.error || errorMessage;
        } catch {
          errorMessage = `Server error (${res.status}). Check that you are logged in and try again.`;
        }
        throw new Error(errorMessage);
      }

      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setScanning(false);
    }
  }

  async function handleEnhance() {
    if (!result?.resumeId) return;
    setEnhancing(true);
    setEnhanceError("");

    try {
      const res = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: result.resumeId,
          jobDescription: jobDescription.trim() || undefined,
          targetScore: result.aiAnalysis?.enhancementPotential || 88,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Enhancement failed");
      }

      const data = await res.json();
      setEnhancedText(data.enhancedText);
    } catch (err: any) {
      setEnhanceError(err.message || "Enhancement failed");
    } finally {
      setEnhancing(false);
    }
  }

  function downloadEnhanced() {
    if (!enhancedText) return;
    const blob = new Blob([enhancedText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "enhanced_resume.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleReset() {
    setFile(null);
    setResult(null);
    setError("");
    setJobDescription("");
    setEnhancedText(null);
    setEnhanceError("");
    setExpandedSection(null);
  }

  const allGaps = result
    ? [
        ...(result.gaps?.critical || []),
        ...(result.gaps?.important || []),
        ...(result.gaps?.minor || []),
      ]
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-display-sm mb-1">ATS Scanner</h1>
        <p className="text-text-secondary text-sm">
          Upload your resume and get an instant ATS compatibility score
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Upload + JD */}
        <div className="space-y-6">
          <GlassCard>
            <h2 className="text-h3 mb-4 flex items-center gap-2">
              <FileText size={18} className="text-accent-primary" />
              Upload Resume
            </h2>
            <DropZone
              onFileAccepted={handleFileAccepted}
              maxSize={5 * 1024 * 1024}
            />
            {file && (
              <div className="mt-4 flex items-center gap-3 p-3 rounded-xl bg-accent-primary/5 border border-accent-primary/10">
                <FileText size={18} className="text-accent-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{file.name}</p>
                  <p className="text-xs text-text-secondary">
                    {(file.size / 1024).toFixed(1)} KB · Ready to scan
                  </p>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setResult(null);
                  }}
                  className="text-text-secondary hover:text-accent-danger transition-colors text-lg leading-none"
                >
                  ×
                </button>
              </div>
            )}
          </GlassCard>

          <GlassCard>
            <h2 className="text-h3 mb-4 flex items-center gap-2">
              <ScanLine size={18} className="text-accent-secondary" />
              Job Description
              <span className="text-[10px] px-2 py-0.5 rounded bg-white/[0.06] text-text-secondary ml-auto">
                Optional — boosts AI accuracy
              </span>
            </h2>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here for targeted keyword analysis and AI match scoring..."
              className="w-full h-40 bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-accent-primary/30 focus:ring-1 focus:ring-accent-primary/20 transition-all resize-none"
            />
          </GlassCard>

          {error && (
            <div className="p-4 rounded-xl bg-accent-danger/10 border border-accent-danger/20 text-accent-danger text-sm flex items-center gap-2">
              <AlertTriangle size={16} />
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleScan}
              loading={scanning}
              disabled={!file}
            >
              <ScanLine size={16} />
              {scanning ? "Scanning with AI..." : "Scan Resume"}
            </Button>
            {result && (
              <Button variant="glass" onClick={handleReset}>
                <RotateCcw size={16} />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Right: Results */}
        <AnimatePresence mode="wait">
          {scanning ? (
            <motion.div
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center"
            >
              <GlassCard className="w-full text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full border-2 border-accent-primary border-t-transparent animate-spin" />
                <p className="text-text-secondary text-sm">Analyzing your resume with Claude Opus...</p>
                <p className="text-text-secondary/50 text-xs mt-1">
                  Multi-dimensional ATS + AI deep analysis (30–60s)
                </p>
              </GlassCard>
            </motion.div>
          ) : result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Score card */}
              <GlassCard className="text-center">
                {result.isPremium && result.aiAnalysis ? (
                  <>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Brain size={14} className="text-purple-400" />
                      <span className="text-xs text-purple-400 font-semibold uppercase tracking-wider">
                        Claude AI True Score
                      </span>
                    </div>
                    <ScoreGauge score={result.aiAnalysis.trueScore} size={180} animate />

                    {/* Career level + industry */}
                    <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
                      <span className="flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300">
                        <User size={10} />
                        {result.aiAnalysis.careerLevel}
                      </span>
                      {result.aiAnalysis.industryAlignment.slice(0, 2).map((ind) => (
                        <span key={ind} className="text-[10px] px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.08] text-text-secondary">
                          {ind}
                        </span>
                      ))}
                    </div>

                    <p className="font-mono text-sm text-text-secondary mt-2">
                      Grade:{" "}
                      <span className="text-text-primary font-bold">{result.grade}</span>
                    </p>
                    <p className={`text-xs mt-1 ${result.isATSFriendly ? "text-green-400" : "text-yellow-400"}`}>
                      {result.isATSFriendly ? "✓ ATS-friendly resume" : "⚠ Needs improvement for ATS"}
                    </p>
                    <p className="text-xs text-purple-400/70 mt-1">
                      Enhancement potential: up to {result.aiAnalysis.enhancementPotential}/100
                    </p>
                  </>
                ) : (
                  <>
                    <ScoreGauge score={result.overallScore} size={180} animate />
                    <p className="font-mono text-sm text-text-secondary mt-2">
                      Grade: <span className="text-text-primary font-bold">{result.grade}</span>
                    </p>
                    <p className={`text-xs mt-1 ${result.isATSFriendly ? "text-green-400" : "text-yellow-400"}`}>
                      {result.isATSFriendly ? "✓ ATS-friendly resume" : "⚠ Needs improvement for ATS"}
                    </p>
                    {result.premiumTeaser && (
                      <div className="mt-3 p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                        <div className="flex items-center gap-2 justify-center">
                          <Lock size={12} className="text-purple-400" />
                          <span className="text-xs text-purple-300">
                            AI True Score:{" "}
                            <span className="blur-sm select-none font-mono">
                              {result.premiumTeaser.blurredScore}
                            </span>
                            /100
                          </span>
                        </div>
                        <p className="text-[10px] text-purple-400/70 mt-1">
                          Upgrade to Premium to see AI score
                        </p>
                      </div>
                    )}
                  </>
                )}
              </GlassCard>

              {/* Score Breakdown */}
              <GlassCard>
                <h3 className="text-h3 mb-4 flex items-center gap-2">
                  <BarChart2 size={16} className="text-accent-primary" />
                  Score Breakdown
                </h3>
                <div className="space-y-4">
                  {Object.entries(scoreLabels).map(([key, { label, color }]) => {
                    const score = result[key as keyof ScanResult] as number;
                    return (
                      <div key={key}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-text-secondary">{label}</span>
                          <span className={`font-mono font-bold ${getScoreColor(score)}`}>
                            {score}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${score}%` }}
                            transition={{ duration: 1, delay: 0.3 }}
                            className={`h-full rounded-full ${color}`}
                          />
                        </div>
                      </div>
                    );
                  })}

                  {/* Writing Quality (AI-only) */}
                  {result.isPremium && result.aiAnalysis && (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-text-secondary flex items-center gap-1">
                          Writing Quality
                          <Brain size={10} className="text-purple-400" />
                        </span>
                        <span className={`font-mono font-bold ${getScoreColor(result.aiAnalysis.writingQualityScore)}`}>
                          {result.aiAnalysis.writingQualityScore}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${result.aiAnalysis.writingQualityScore}%` }}
                          transition={{ duration: 1, delay: 0.8 }}
                          className="h-full rounded-full bg-purple-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </GlassCard>

              {/* Quick Wins */}
              {result.isPremium && result.aiAnalysis && result.aiAnalysis.quickWins?.length > 0 && (
                <GlassCard className="border border-green-500/20">
                  <h3 className="text-h3 mb-4 flex items-center gap-2">
                    <Zap size={16} className="text-green-400" />
                    Quick Wins
                    <span className="ml-auto text-[10px] text-text-secondary">Do these first</span>
                  </h3>
                  <div className="space-y-3">
                    {result.aiAnalysis.quickWins.map((win, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-3 rounded-xl bg-green-500/5 border border-green-500/10"
                      >
                        <span className="w-5 h-5 rounded-full bg-green-500/20 text-green-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-text-primary">{win.action}</p>
                          <p className="text-[10px] text-green-400/70 mt-0.5">{win.impact}</p>
                        </div>
                        <span className="flex items-center gap-1 text-[10px] text-text-secondary/60 flex-shrink-0">
                          <Clock size={9} />
                          {win.timeEstimate}
                        </span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {/* Premium AI: Critical Fixes */}
              {result.isPremium && result.aiAnalysis && result.aiAnalysis.criticalFixes.length > 0 && (
                <GlassCard className="border border-purple-500/20">
                  <h3 className="text-h3 mb-4 flex items-center gap-2">
                    <Brain size={16} className="text-purple-400" />
                    AI Critical Fixes
                    <span className="ml-auto text-[10px] px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      PREMIUM
                    </span>
                  </h3>
                  <div className="space-y-3">
                    {result.aiAnalysis.criticalFixes.map((fix, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl border-l-2 ${getPriorityColor(fix.priority)}`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className="text-xs font-semibold text-text-primary">{fix.issue}</p>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className={`text-[10px] px-1.5 py-0.5 rounded border font-mono ${getPriorityBadge(fix.priority)}`}>
                              {fix.priority}
                            </span>
                            <span className="text-[10px] text-purple-400 font-mono">{fix.impact}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <Tag size={9} className="text-text-secondary/50 mt-0.5 flex-shrink-0" />
                          <span className="text-[9px] text-text-secondary/50 uppercase tracking-wider">{fix.category}</span>
                        </div>
                        <p className="text-[10px] text-text-secondary mt-1.5 leading-relaxed">→ {fix.fix}</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {/* Premium AI: Insights */}
              {result.isPremium && result.aiAnalysis && result.aiAnalysis.insights.length > 0 && (
                <GlassCard className="border border-purple-500/20">
                  <h3 className="text-h3 mb-4 flex items-center gap-2">
                    <Lightbulb size={16} className="text-purple-400" />
                    AI Insights
                  </h3>
                  <div className="space-y-2">
                    {result.aiAnalysis.insights.map((insight, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-text-secondary">
                        <Sparkles size={12} className="text-purple-400 mt-0.5 flex-shrink-0" />
                        {insight}
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {/* ATS Risk Factors */}
              {result.isPremium && result.aiAnalysis && result.aiAnalysis.atsRiskFactors?.length > 0 && (
                <GlassCard className="border border-red-500/20">
                  <h3 className="text-h3 mb-4 flex items-center gap-2">
                    <Shield size={16} className="text-red-400" />
                    ATS Risk Factors
                  </h3>
                  <div className="space-y-2">
                    {result.aiAnalysis.atsRiskFactors.map((risk, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-text-secondary">
                        <AlertTriangle size={11} className="text-red-400 mt-0.5 flex-shrink-0" />
                        {risk}
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {/* Section-by-Section Feedback */}
              {result.isPremium && result.aiAnalysis && Object.keys(result.aiAnalysis.aiSectionFeedback || {}).length > 0 && (
                <GlassCard>
                  <h3 className="text-h3 mb-4 flex items-center gap-2">
                    <FileText size={16} className="text-accent-primary" />
                    Section Feedback
                  </h3>
                  <div className="space-y-2">
                    {Object.entries(result.aiAnalysis.aiSectionFeedback).map(([section, data]) => (
                      <div key={section} className="rounded-xl border border-white/[0.06] overflow-hidden">
                        <button
                          onClick={() => setExpandedSection(expandedSection === section ? null : section)}
                          className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-white/[0.02] transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-text-primary capitalize">{section}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5">
                              <div className="w-16 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${getScoreBg(data.score)}`}
                                  style={{ width: `${data.score}%` }}
                                />
                              </div>
                              <span className={`text-[10px] font-mono font-bold ${getScoreColor(data.score)}`}>
                                {data.score}
                              </span>
                            </div>
                            <ChevronRight
                              size={12}
                              className={`text-text-secondary/50 transition-transform ${expandedSection === section ? "rotate-90" : ""}`}
                            />
                          </div>
                        </button>
                        {expandedSection === section && (
                          <div className="px-3 pb-3 text-[11px] text-text-secondary leading-relaxed border-t border-white/[0.04]">
                            <p className="mt-2">{data.feedback}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {/* Job Match Analysis */}
              {result.isPremium && result.aiAnalysis?.matchAnalysis && (
                <GlassCard className="border border-blue-500/20">
                  <h3 className="text-h3 mb-3 flex items-center gap-2">
                    <Target size={16} className="text-blue-400" />
                    Job Match Analysis
                    {result.aiAnalysis.jobMatchScore !== null && (
                      <span className={`ml-auto font-mono font-bold text-sm ${getScoreColor(result.aiAnalysis.jobMatchScore)}`}>
                        {result.aiAnalysis.jobMatchScore}/100
                      </span>
                    )}
                  </h3>

                  {result.aiAnalysis.jobMatchScore !== null && (
                    <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden mb-3">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${result.aiAnalysis.jobMatchScore}%` }}
                        transition={{ duration: 1 }}
                        className={`h-full rounded-full ${getScoreBg(result.aiAnalysis.jobMatchScore)}`}
                      />
                    </div>
                  )}

                  <p className="text-sm text-text-secondary mb-3">{result.aiAnalysis.matchAnalysis}</p>

                  {result.aiAnalysis.missingJobKeywords?.length > 0 && (
                    <div className="mb-3">
                      <p className="text-[10px] text-text-secondary/60 uppercase tracking-wider mb-2">Missing Keywords</p>
                      <div className="flex flex-wrap gap-1.5">
                        {result.aiAnalysis.missingJobKeywords.slice(0, 12).map((kw) => (
                          <span key={kw} className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-300">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.aiAnalysis.tailoringTips?.length > 0 && (
                    <div>
                      <p className="text-[10px] text-text-secondary/60 uppercase tracking-wider mb-2">Tailoring Tips</p>
                      <div className="space-y-1.5">
                        {result.aiAnalysis.tailoringTips.map((tip, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-text-secondary">
                            <TrendingUp size={11} className="text-blue-400 mt-0.5 flex-shrink-0" />
                            {tip}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </GlassCard>
              )}

              {/* Premium: Enhancement */}
              {result.isPremium && result.aiAnalysis && (
                <GlassCard className="border border-green-500/20">
                  <div className="flex items-start gap-3">
                    <ArrowUpCircle size={20} className="text-green-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-text-primary mb-1">
                        One-Click Enhancement → {result.aiAnalysis.enhancementPotential}/100
                      </h3>
                      <p className="text-xs text-text-secondary mb-3">
                        Claude AI rewrites your bullets, strengthens your summary, and weaves in
                        job keywords — all while keeping everything truthful and accurate.
                      </p>
                      {enhanceError && (
                        <p className="text-xs text-red-400 mb-2">{enhanceError}</p>
                      )}
                      {!enhancedText ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={handleEnhance}
                          loading={enhancing}
                        >
                          <Sparkles size={14} />
                          {enhancing ? "AI Enhancing Resume..." : "Enhance My Resume"}
                        </Button>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs text-green-400 flex items-center gap-1">
                            <CheckCircle2 size={12} />
                            Resume enhanced successfully!
                          </p>
                          <div className="flex gap-2 flex-wrap">
                            <Button variant="primary" size="sm" onClick={downloadEnhanced}>
                              <Download size={14} />
                              Download Enhanced Resume
                            </Button>
                            <Button
                              variant="glass"
                              size="sm"
                              onClick={() => setEnhancedText(null)}
                            >
                              Re-enhance
                            </Button>
                          </div>
                          <details className="mt-2">
                            <summary className="text-xs text-text-secondary cursor-pointer hover:text-text-primary">
                              Preview enhanced text
                            </summary>
                            <pre className="mt-2 text-[10px] text-text-secondary bg-white/[0.02] border border-white/[0.06] rounded-lg p-3 max-h-64 overflow-y-auto whitespace-pre-wrap">
                              {enhancedText}
                            </pre>
                          </details>
                        </div>
                      )}
                    </div>
                  </div>
                </GlassCard>
              )}

              {/* Strengths */}
              {(result.isPremium
                ? result.aiAnalysis?.keyStrengths
                : result.strengths
              )?.length && (
                <GlassCard>
                  <h3 className="text-h3 mb-4 flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-green-400" />
                    Strengths
                  </h3>
                  <div className="space-y-2">
                    {(result.isPremium && result.aiAnalysis?.keyStrengths?.length
                      ? result.aiAnalysis.keyStrengths
                      : result.strengths
                    ).map((s, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-text-secondary">
                        <ChevronRight size={12} className="text-green-400 mt-0.5 flex-shrink-0" />
                        {s}
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {/* Gaps */}
              {allGaps.length > 0 && (
                <GlassCard>
                  <h3 className="text-h3 mb-4 flex items-center gap-2">
                    <AlertTriangle size={16} className="text-yellow-400" />
                    Issues Found ({allGaps.length})
                  </h3>
                  <div className="space-y-3">
                    {allGaps.slice(0, 8).map((gap, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-white/[0.02] border-l-2 border-l-yellow-500/40"
                      >
                        <p className="text-xs font-medium text-text-primary">{gap.description}</p>
                        <p className="text-[10px] text-text-secondary mt-1">{gap.suggestion}</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              )}

              {/* Free user upgrade CTA */}
              {!result.isPremium && (
                <GlassCard className="border border-purple-500/30 bg-purple-500/5">
                  <div className="text-center py-4">
                    <Lock size={32} className="text-purple-400 mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-text-primary mb-2">
                      Unlock Full Premium Analysis
                    </h3>
                    <p className="text-xs text-text-secondary mb-4">
                      Get AI true score, critical fixes with exact instructions, job match
                      analysis, and one-click resume enhancement to 85%+
                    </p>
                    <a href="/dashboard/upgrade">
                      <Button variant="primary" size="sm">
                        <Sparkles size={14} />
                        Upgrade to Premium
                      </Button>
                    </a>
                  </div>
                </GlassCard>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center"
            >
              <GlassCard className="w-full text-center py-16">
                <ScanLine size={48} className="text-text-secondary/20 mx-auto mb-4" />
                <p className="text-text-secondary text-sm">Upload your resume to get started</p>
                <p className="text-text-secondary/50 text-xs mt-1">
                  AI-powered analysis: formatting, keywords, impact & more
                </p>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
