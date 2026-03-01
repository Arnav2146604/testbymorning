"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  KanbanSquare,
  Plus,
  MoreHorizontal,
  Building2,
  Calendar,
  FileText,
  Trash2,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";

interface Application {
  id: string;
  company: string;
  role: string;
  status: string;
  appliedDate: string;
  resumeVersion?: string;
  notes?: string;
  url?: string;
}

const columns = [
  { id: "SAVED", label: "Saved", color: "border-white/20" },
  { id: "APPLIED", label: "Applied", color: "border-accent-primary/40" },
  { id: "INTERVIEWING", label: "Interviewing", color: "border-accent-warning/40" },
  { id: "OFFERED", label: "Offered", color: "border-accent-success/40" },
  { id: "REJECTED", label: "Rejected", color: "border-accent-danger/40" },
];

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  useEffect(() => {
    async function fetchApplications() {
      try {
        const res = await fetch("/api/applications");
        if (res.ok) {
          const data = await res.json();
          setApplications(data.applications || []);
        }
      } catch (err) {
        console.error("Failed to fetch applications:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchApplications();
  }, []);

  async function updateStatus(appId: string, newStatus: string) {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
    );
    await fetch(`/api/applications/${appId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    }).catch(console.error);
  }

  async function deleteApplication(appId: string) {
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    await fetch(`/api/applications/${appId}`, { method: "DELETE" }).catch(console.error);
  }

  function handleDragStart(e: React.DragEvent, appId: string) {
    setDraggedItem(appId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }

  function handleDrop(e: React.DragEvent, columnId: string) {
    e.preventDefault();
    if (draggedItem) {
      updateStatus(draggedItem, columnId);
      setDraggedItem(null);
    }
  }

  function getColumnApps(columnId: string) {
    return applications.filter((a) => a.status === columnId);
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
          <h1 className="text-display-sm mb-1">Applications</h1>
          <p className="text-text-secondary text-sm">
            Track your job applications across stages
          </p>
        </div>
        <Button variant="glass" size="sm">
          <Plus size={14} /> Add Application
        </Button>
      </div>

      {/* Kanban board */}
      <div className="overflow-x-auto pb-4 -mx-4 px-4">
        <div className="flex gap-4 min-w-[900px]">
          {columns.map((col) => {
            const colApps = getColumnApps(col.id);
            return (
              <div
                key={col.id}
                className="flex-1 min-w-[200px]"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                <div className={`mb-3 flex items-center justify-between px-1`}>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full border-2 ${col.color}`} />
                    <span className="text-xs font-medium text-text-secondary">{col.label}</span>
                  </div>
                  <span className="text-[10px] font-mono text-text-secondary/50 bg-white/[0.03] px-1.5 py-0.5 rounded">
                    {colApps.length}
                  </span>
                </div>

                <div className="space-y-3 min-h-[400px] p-2 rounded-xl bg-white/[0.01] border border-dashed border-white/[0.04]">
                  {loading ? (
                    <div className="space-y-3">
                      {[1, 2].map((i) => (
                        <div key={i} className="h-24 rounded-xl bg-white/[0.03] animate-pulse" />
                      ))}
                    </div>
                  ) : colApps.length === 0 ? (
                    <div className="flex items-center justify-center h-24 text-[10px] text-text-secondary/30">
                      Drop here
                    </div>
                  ) : (
                    colApps.map((app) => (
                      <motion.div
                        key={app.id}
                        layout
                        draggable
                        onDragStart={(e: any) => handleDragStart(e, app.id)}
                        className="cursor-grab active:cursor-grabbing"
                      >
                        <GlassCard className="!p-3 hover:bg-white/[0.04] transition-colors">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Building2 size={14} className="text-text-secondary flex-shrink-0" />
                              <p className="text-xs font-medium text-text-primary truncate">
                                {app.company}
                              </p>
                            </div>
                            <button
                              onClick={() => deleteApplication(app.id)}
                              className="text-text-secondary/30 hover:text-accent-danger transition-colors p-0.5"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                          <p className="text-[10px] text-text-secondary mb-2 truncate">{app.role}</p>
                          <div className="flex items-center gap-2 text-[10px] text-text-secondary/50">
                            <Calendar size={10} />
                            {new Date(app.appliedDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })}
                            {app.resumeVersion && (
                              <>
                                <span>•</span>
                                <FileText size={10} />
                                <span>v{app.resumeVersion}</span>
                              </>
                            )}
                          </div>
                        </GlassCard>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
