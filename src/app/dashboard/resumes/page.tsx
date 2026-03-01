"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Upload,
  Trash2,
  Star,
  Calendar,
  ScanLine,
  Wand2,
  MoreVertical,
  X,
} from "lucide-react";

interface Resume {
  id: string;
  fileName: string;
  fileType: string | null;
  fileSize: number;
  isDefault: boolean;
  createdAt: string;
  _count: { atsScans: number; tailoredResumes: number };
}

export default function ResumesPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchResumes = useCallback(async () => {
    try {
      const res = await fetch("/api/resumes");
      if (res.ok) {
        const data = await res.json();
        setResumes(data.resumes || []);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  async function handleUpload(file: File) {
    setError("");
    if (file.size > 5 * 1024 * 1024) {
      setError("File must be under 5MB");
      return;
    }
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["pdf", "docx"].includes(ext || "")) {
      setError("Only PDF and DOCX files are accepted");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/resumes", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Upload failed");
        return;
      }
      fetchResumes();
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSetDefault(id: string) {
    await fetch(`/api/resumes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    setMenuOpen(null);
    fetchResumes();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this resume and all associated scans/tailored versions?"))
      return;
    await fetch(`/api/resumes/${id}`, { method: "DELETE" });
    setMenuOpen(null);
    fetchResumes();
  }

  function formatFileSize(bytes: number) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-400" />
            My Resumes
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Upload and manage your resume files
          </p>
        </div>
        <label
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition ${
            uploading
              ? "bg-white/5 text-slate-500 cursor-wait"
              : "bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:opacity-90"
          }`}
        >
          <Upload className="w-4 h-4" />
          {uploading ? "Uploading..." : "Upload Resume"}
          <input
            type="file"
            className="hidden"
            accept=".pdf,.docx"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {error && (
        <div className="flex items-center justify-between px-4 py-2.5 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-sm text-red-400">{error}</p>
          <button onClick={() => setError("")} className="text-red-400/60 hover:text-red-400">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files[0];
          if (f) handleUpload(f);
        }}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition ${
          dragOver
            ? "border-blue-500/50 bg-blue-500/5"
            : "border-white/[0.06] bg-white/[0.01]"
        }`}
      >
        <Upload className="w-8 h-8 text-slate-600 mx-auto mb-2" />
        <p className="text-sm text-slate-400">
          Drag & drop your resume here, or click the upload button above
        </p>
        <p className="text-xs text-slate-600 mt-1">PDF or DOCX, max 5MB</p>
      </div>

      {/* Resume list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : resumes.length === 0 ? (
        <div className="text-center py-16 bg-white/[0.02] border border-white/[0.04] rounded-xl">
          <FileText className="w-12 h-12 text-slate-700 mx-auto mb-3" />
          <p className="text-sm text-slate-500">No resumes uploaded yet</p>
          <p className="text-xs text-slate-600 mt-1">
            Upload your first resume to get started with scanning and tailoring
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {resumes.map((resume, i) => (
              <motion.div
                key={resume.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 flex items-center gap-4 hover:bg-white/[0.04] transition relative group"
              >
                {/* Icon */}
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    resume.isDefault
                      ? "bg-blue-500/15 ring-1 ring-blue-500/30"
                      : "bg-white/5"
                  }`}
                >
                  <FileText
                    className={`w-5 h-5 ${
                      resume.isDefault ? "text-blue-400" : "text-slate-500"
                    }`}
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-slate-200 truncate">
                      {resume.fileName}
                    </p>
                    {resume.isDefault && (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded text-[10px] font-semibold uppercase tracking-wider flex-shrink-0">
                        <Star className="w-2.5 h-2.5" /> Default
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                    <span>{formatFileSize(resume.fileSize)}</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(resume.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <ScanLine className="w-3 h-3" />
                      {resume._count.atsScans} scans
                    </span>
                    <span className="flex items-center gap-1">
                      <Wand2 className="w-3 h-3" />
                      {resume._count.tailoredResumes} tailored
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="relative">
                  <button
                    onClick={() =>
                      setMenuOpen(menuOpen === resume.id ? null : resume.id)
                    }
                    className="p-2 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {menuOpen === resume.id && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setMenuOpen(null)}
                      />
                      <div className="absolute right-0 top-full mt-1 z-20 bg-[#1A1A24] border border-white/10 rounded-lg shadow-xl overflow-hidden min-w-[160px]">
                        {!resume.isDefault && (
                          <button
                            onClick={() => handleSetDefault(resume.id)}
                            className="w-full text-left px-4 py-2.5 text-xs text-slate-300 hover:bg-white/5 transition flex items-center gap-2"
                          >
                            <Star className="w-3.5 h-3.5" /> Set as Default
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(resume.id)}
                          className="w-full text-left px-4 py-2.5 text-xs text-red-400 hover:bg-red-500/10 transition flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
