"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Briefcase,
  Clock,
  Building2,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary?: string;
  postedAt: string;
  matchScore: number;
  url: string;
  skills: string[];
  saved: boolean;
}

const container = { visible: { transition: { staggerChildren: 0.06 } } };
const item = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  async function fetchJobs(searchQuery?: string) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("q", searchQuery);
      if (location) params.set("location", location);
      const res = await fetch(`/api/jobs?${params}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    } finally {
      setLoading(false);
    }
  }

  async function toggleSave(jobId: string) {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, saved: !j.saved } : j))
    );
    await fetch(`/api/jobs/${jobId}/save`, { method: "POST" }).catch(console.error);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    fetchJobs(query);
  }

  function getMatchColor(score: number) {
    if (score >= 85) return "text-accent-success bg-accent-success/10 border-accent-success/20";
    if (score >= 70) return "text-accent-primary bg-accent-primary/10 border-accent-primary/20";
    if (score >= 50) return "text-accent-warning bg-accent-warning/10 border-accent-warning/20";
    return "text-text-secondary bg-white/[0.05] border-white/[0.08]";
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-display-sm mb-1">Job Feed</h1>
          <p className="text-text-secondary text-sm">
            AI-curated jobs matched to your profile
          </p>
        </div>
      </div>

      {/* Search bar */}
      <GlassCard>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Job title, skills, or company..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              icon={<Search size={16} />}
            />
          </div>
          <div className="w-full sm:w-48">
            <Input
              placeholder="Location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              icon={<MapPin size={16} />}
            />
          </div>
          <Button type="submit" variant="primary">
            <Search size={16} />
            Search
          </Button>
          <Button
            type="button"
            variant="glass"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={16} />
          </Button>
        </form>
      </GlassCard>

      {/* Job list */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/[0.02] animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <GlassCard className="text-center py-16">
          <Briefcase size={48} className="text-text-secondary/20 mx-auto mb-4" />
          <p className="text-text-secondary text-sm">
            No jobs found. Try adjusting your search or upload your resume for AI-matched jobs.
          </p>
        </GlassCard>
      ) : (
        <motion.div initial="hidden" animate="visible" variants={container} className="space-y-4">
          {jobs.map((job) => (
            <motion.div key={job.id} variants={item}>
              <GlassCard className="hover:bg-white/[0.04] transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/[0.05] flex items-center justify-center flex-shrink-0">
                    <Building2 size={20} className="text-text-secondary" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-text-primary">{job.title}</h3>
                        <p className="text-xs text-text-secondary flex items-center gap-2 mt-0.5">
                          <span>{job.company}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MapPin size={10} />
                            {job.location}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span
                          className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${getMatchColor(
                            job.matchScore
                          )}`}
                        >
                          <TrendingUp size={10} />
                          {job.matchScore}% match
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {job.skills.slice(0, 6).map((skill, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded bg-white/[0.05] text-text-secondary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-3 text-[10px] text-text-secondary/60">
                        <span className="flex items-center gap-1">
                          <Briefcase size={10} />
                          {job.type}
                        </span>
                        {job.salary && (
                          <span>{job.salary}</span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock size={10} />
                          {job.postedAt}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleSave(job.id)}
                          className="p-2 rounded-lg hover:bg-white/[0.05] transition-colors"
                        >
                          {job.saved ? (
                            <BookmarkCheck size={16} className="text-accent-primary" />
                          ) : (
                            <Bookmark size={16} className="text-text-secondary" />
                          )}
                        </button>
                        <a href={job.url} target="_blank" rel="noopener noreferrer">
                          <Button variant="glass" size="sm">
                            Apply <ExternalLink size={12} />
                          </Button>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
