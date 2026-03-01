"use client";

import { useState, useEffect } from "react";
import { FileText, Sparkles, Download, Copy, ChevronDown, ChevronUp } from "lucide-react";

interface CoverLetter {
  id: string;
  company: string | null;
  role: string | null;
  tone: string;
  content?: string;
  createdAt: string;
}

export default function CoverLettersPage() {
  const [letters, setLetters] = useState<CoverLetter[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [expandedContent, setExpandedContent] = useState<Record<string, string>>({});

  // Form state
  const [jd, setJd] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [tone, setTone] = useState("professional");
  const [result, setResult] = useState<{ id: string; content: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchLetters();
  }, []);

  async function fetchLetters() {
    try {
      const res = await fetch("/api/cover-letters");
      if (res.ok) {
        const data = await res.json();
        setLetters(data.coverLetters || []);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (jd.length < 50) {
      setError("Job description must be at least 50 characters");
      return;
    }

    setGenerating(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/cover-letters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobDescription: jd,
          companyName: company,
          roleName: role,
          tone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Generation failed");
        return;
      }

      setResult({ id: data.id, content: data.content });
      fetchLetters(); // Refresh list
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <FileText className="w-6 h-6 text-purple-400" />
          Cover Letters
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          AI-generated cover letters tailored to specific job descriptions
        </p>
      </div>

      {/* Generator */}
      <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-6">
        <h2 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          Generate New Cover Letter
        </h2>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Company Name</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Flipkart"
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-purple-500/50 transition"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">Role</label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Senior Software Engineer"
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-purple-500/50 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              Job Description <span className="text-red-400">*</span>
            </label>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste the full job description here (min. 50 characters)..."
              rows={6}
              required
              className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-purple-500/50 transition resize-none"
            />
            <p className="text-xs text-slate-500 mt-1">{jd.length} characters</p>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Tone</label>
            <div className="flex gap-2">
              {[
                { value: "professional", label: "Professional" },
                { value: "formal", label: "Formal" },
                { value: "casual", label: "Conversational" },
              ].map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTone(t.value)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium transition ${
                    tone === t.value
                      ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                      : "bg-white/[0.03] text-slate-400 border border-white/[0.06] hover:border-white/10"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={generating || jd.length < 50}
            className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
          >
            {generating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Cover Letter
              </>
            )}
          </button>
        </form>
      </div>

      {/* Generated result */}
      {result && (
        <div className="bg-white/[0.03] border border-purple-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-purple-400">
              Generated Cover Letter
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => copyToClipboard(result.content)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 text-slate-300 rounded-lg text-xs hover:bg-white/10 transition"
              >
                <Copy className="w-3 h-3" /> Copy
              </button>
            </div>
          </div>
          <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap bg-white/[0.02] rounded-lg p-4 border border-white/[0.04]">
            {result.content}
          </div>
        </div>
      )}

      {/* History */}
      <div>
        <h2 className="text-sm font-semibold text-slate-300 mb-4">
          Previous Cover Letters ({letters.length})
        </h2>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : letters.length === 0 ? (
          <div className="text-center py-12 bg-white/[0.02] border border-white/[0.04] rounded-xl">
            <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No cover letters yet</p>
            <p className="text-xs text-slate-600 mt-1">
              Generate your first one using the form above
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {letters.map((letter) => (
              <div
                key={letter.id}
                className="bg-white/[0.03] border border-white/[0.06] rounded-xl overflow-hidden"
              >
                <button
                  onClick={async () => {
                    if (expandedId === letter.id) {
                      setExpandedId(null);
                    } else {
                      setExpandedId(letter.id);
                      // Fetch content if not loaded
                      if (!expandedContent[letter.id]) {
                        try {
                          const res = await fetch(`/api/cover-letters/${letter.id}`);
                          if (res.ok) {
                            const data = await res.json();
                            setExpandedContent((prev) => ({
                              ...prev,
                              [letter.id]: data.content,
                            }));
                          }
                        } catch {
                          // Silently fail
                        }
                      }
                    }
                  }}
                  className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-white/[0.02] transition text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 bg-purple-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4 text-purple-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-200 truncate">
                        {letter.company || "Unknown"} — {letter.role || "Unknown Role"}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(letter.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        · {letter.tone}
                      </div>
                    </div>
                  </div>
                  {expandedId === letter.id ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  )}
                </button>

                {expandedId === letter.id && (
                  <div className="px-5 pb-4 border-t border-white/[0.04]">
                    {expandedContent[letter.id] ? (
                      <>
                        <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap py-4">
                          {expandedContent[letter.id]}
                        </div>
                        <button
                          onClick={() =>
                            copyToClipboard(expandedContent[letter.id])
                          }
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 text-slate-400 rounded-lg text-xs hover:bg-white/10 transition"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                      </>
                    ) : (
                      <div className="py-4 text-center">
                        <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
