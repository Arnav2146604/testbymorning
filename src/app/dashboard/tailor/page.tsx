"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wand2,
  FileText,
  AlertTriangle,
  ArrowRight,
  ArrowDown,
  Download,
  RotateCcw,
  Sparkles,
  Target,
  Diff,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import DropZone from "@/components/ui/DropZone";
import ScoreGauge from "@/components/ui/ScoreGauge";

interface TailorResult {
  id: string;
  originalScore: number;
  tailoredScore: number;
  keywordsAdded: string[];
  bulletsRewritten: number;
  iterationCount: number;
  downloadUrl: string;
  jdAnalysis: {
    title: string;
    company: string;
    seniorityLevel: string;
    requiredSkills: string[];
    preferredSkills: string[];
  };
}

export default function TailorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [tailoring, setTailoring] = useState(false);
  const [result, setResult] = useState<TailorResult | null>(null);
  const [error, setError] = useState("");

  const handleFileDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setResult(null);
      setError("");
    }
  }, []);

  async function handleTailor() {
    if (!file || !jobDescription.trim()) return;
    setTailoring(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("jobDescription", jobDescription);

      const res = await fetch("/api/tailor", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Tailoring failed");
      }

      setResult(await res.json());
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setTailoring(false);
    }
  }

  function handleReset() {
    setFile(null);
    setResult(null);
    setError("");
    setJobDescription("");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      <div>
        <h1 className="text-display-sm mb-1">Smart Tailoring</h1>
        <p className="text-text-secondary text-sm">
          AI-optimizes your resume for a specific job description
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div
            key="input"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {/* Resume upload */}
            <GlassCard>
              <h2 className="text-h3 mb-4 flex items-center gap-2">
                <FileText size={18} className="text-accent-primary" />
                Your Resume
              </h2>
              <DropZone
                onDrop={handleFileDrop}
                accept={{ "application/pdf": [".pdf"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] }}
                maxSize={5 * 1024 * 1024}
              />
              {file && (
                <div className="mt-4 flex items-center gap-3 p-3 rounded-xl bg-accent-primary/5 border border-accent-primary/10">
                  <FileText size={18} className="text-accent-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{file.name}</p>
                    <p className="text-xs text-text-secondary">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button
                    onClick={() => setFile(null)}
                    className="text-text-secondary hover:text-accent-danger transition-colors"
                  >
                    ×
                  </button>
                </div>
              )}
            </GlassCard>

            {/* Job description */}
            <GlassCard>
              <h2 className="text-h3 mb-4 flex items-center gap-2">
                <Target size={18} className="text-accent-secondary" />
                Job Description
                <span className="text-[10px] px-2 py-0.5 rounded bg-accent-danger/10 text-accent-danger ml-auto">
                  Required
                </span>
              </h2>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here. Include the job title, requirements, responsibilities, and qualifications for best results..."
                className="w-full h-[260px] bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-accent-primary/30 focus:ring-1 focus:ring-accent-primary/20 transition-all resize-none"
              />
              <p className="text-[10px] text-text-secondary/50 mt-2">
                {jobDescription.length} characters • Min 100 recommended
              </p>
            </GlassCard>

            {/* Action bar */}
            <div className="lg:col-span-2">
              {error && (
                <div className="mb-4 p-4 rounded-xl bg-accent-danger/10 border border-accent-danger/20 text-accent-danger text-sm flex items-center gap-2">
                  <AlertTriangle size={16} />
                  {error}
                </div>
              )}

              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
                onClick={handleTailor}
                isLoading={tailoring}
                disabled={!file || jobDescription.trim().length < 50}
              >
                <Wand2 size={18} />
                {tailoring ? "AI is tailoring your resume..." : "Tailor My Resume"}
              </Button>

              {tailoring && (
                <p className="text-xs text-text-secondary/50 mt-3">
                  This may take 30–60 seconds. Our AI is analyzing, rewriting, and re-scoring iteratively.
                </p>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* JD Analysis */}
            <GlassCard>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-h3">{result.jdAnalysis.title}</h2>
                  <p className="text-sm text-text-secondary">
                    {result.jdAnalysis.company} • {result.jdAnalysis.seniorityLevel}
                  </p>
                </div>
                <Button variant="glass" size="sm" onClick={handleReset}>
                  <RotateCcw size={14} /> New
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {result.jdAnalysis.requiredSkills.map((skill, i) => (
                  <span
                    key={i}
                    className="text-[10px] px-2 py-1 rounded-md bg-accent-primary/10 text-accent-primary border border-accent-primary/20"
                  >
                    {skill}
                  </span>
                ))}
                {result.jdAnalysis.preferredSkills.map((skill, i) => (
                  <span
                    key={`p-${i}`}
                    className="text-[10px] px-2 py-1 rounded-md bg-white/[0.05] text-text-secondary border border-white/[0.08]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </GlassCard>

            {/* Score comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
              <GlassCard className="text-center">
                <p className="text-xs text-text-secondary mb-3">Original Score</p>
                <ScoreGauge score={result.originalScore} size={140} animated />
              </GlassCard>

              <div className="flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-accent-primary to-accent-secondary flex items-center justify-center">
                  <ArrowRight size={24} className="text-white hidden sm:block" />
                  <ArrowDown size={24} className="text-white sm:hidden" />
                </div>
              </div>

              <GlassCard className="text-center border-accent-success/20">
                <p className="text-xs text-text-secondary mb-3">Tailored Score</p>
                <ScoreGauge score={result.tailoredScore} size={140} animated />
              </GlassCard>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4">
              <GlassCard className="text-center">
                <p className="font-mono text-2xl font-bold gradient-text">
                  +{result.tailoredScore - result.originalScore}
                </p>
                <p className="text-[10px] text-text-secondary mt-1">Score Improvement</p>
              </GlassCard>
              <GlassCard className="text-center">
                <p className="font-mono text-2xl font-bold text-accent-primary">
                  {result.keywordsAdded.length}
                </p>
                <p className="text-[10px] text-text-secondary mt-1">Keywords Added</p>
              </GlassCard>
              <GlassCard className="text-center">
                <p className="font-mono text-2xl font-bold text-accent-secondary">
                  {result.bulletsRewritten}
                </p>
                <p className="text-[10px] text-text-secondary mt-1">Bullets Rewritten</p>
              </GlassCard>
            </div>

            {/* Keywords added */}
            {result.keywordsAdded.length > 0 && (
              <GlassCard>
                <h3 className="text-h3 mb-4 flex items-center gap-2">
                  <Sparkles size={16} className="text-accent-primary" />
                  Keywords Added
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.keywordsAdded.map((kw, i) => (
                    <span
                      key={i}
                      className="text-xs px-3 py-1.5 rounded-lg bg-accent-success/10 text-accent-success border border-accent-success/20"
                    >
                      + {kw}
                    </span>
                  ))}
                </div>
              </GlassCard>
            )}

            {/* Download */}
            <div className="flex gap-3">
              <a href={result.downloadUrl} download>
                <Button variant="primary" size="lg">
                  <Download size={18} />
                  Download Tailored Resume
                </Button>
              </a>
              <Button variant="glass" size="lg" onClick={handleReset}>
                <RotateCcw size={16} />
                Tailor Another
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
