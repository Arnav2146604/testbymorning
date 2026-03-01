"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Shield,
  FileText,
  Trash2,
  Save,
  Upload,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

const container = { visible: { transition: { staggerChildren: 0.08 } } };
const item = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const [name, setName] = useState(session?.user?.name || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (session?.user?.name) setName(session.user.name);
  }, [session]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        await update({ name });
        setMessage({ type: "success", text: "Profile updated successfully" });
      } else {
        setMessage({ type: "error", text: "Failed to update profile" });
      }
    } catch {
      setMessage({ type: "error", text: "Something went wrong" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!confirm("Are you sure you want to delete your account? This action is permanent and cannot be undone.")) return;
    if (!confirm("This will delete ALL your data including resumes, scans, and applications. Type DELETE to confirm.")) return;

    try {
      const res = await fetch("/api/user/account", { method: "DELETE" });
      if (res.ok) {
        window.location.href = "/";
      }
    } catch {
      setMessage({ type: "error", text: "Failed to delete account" });
    }
  }

  const userTier = (session?.user as any)?.tier || "FREE";

  return (
    <motion.div initial="hidden" animate="visible" variants={container} className="space-y-8 max-w-2xl">
      <motion.div variants={item}>
        <h1 className="text-display-sm mb-1">Profile</h1>
        <p className="text-text-secondary text-sm">Manage your account settings</p>
      </motion.div>

      {/* Profile info */}
      <motion.div variants={item}>
        <GlassCard>
          <h2 className="text-h3 mb-6 flex items-center gap-2">
            <User size={18} className="text-accent-primary" />
            Personal Information
          </h2>

          {message && (
            <div
              className={`mb-4 p-3 rounded-xl text-xs ${
                message.type === "success"
                  ? "bg-accent-success/10 border border-accent-success/20 text-accent-success"
                  : "bg-accent-danger/10 border border-accent-danger/20 text-accent-danger"
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<User size={16} />}
            />
            <Input
              label="Email"
              value={session?.user?.email || ""}
              disabled
              icon={<Mail size={16} />}
            />
            <Button type="submit" variant="primary" loading={saving}>
              <Save size={14} />
              Save Changes
            </Button>
          </form>
        </GlassCard>
      </motion.div>

      {/* Subscription */}
      <motion.div variants={item}>
        <GlassCard>
          <h2 className="text-h3 mb-4 flex items-center gap-2">
            <Shield size={18} className="text-accent-secondary" />
            Subscription
          </h2>
          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02]">
            <div>
              <p className="text-sm font-medium text-text-primary">
                {userTier === "FREE" ? "Free" : userTier === "SMART" ? "Smart Tailoring" : "Job Intelligence"} Plan
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                {userTier === "FREE"
                  ? "3 scans per day"
                  : userTier === "SMART"
                    ? "20 tailored resumes per month"
                    : "Unlimited access to all features"}
              </p>
            </div>
            <a href="/dashboard/upgrade">
              <Button variant="glass" size="sm">
                {userTier === "FREE" ? "Upgrade" : "Manage"}
              </Button>
            </a>
          </div>
        </GlassCard>
      </motion.div>

      {/* Default resume */}
      <motion.div variants={item}>
        <GlassCard>
          <h2 className="text-h3 mb-4 flex items-center gap-2">
            <FileText size={18} className="text-accent-primary" />
            Default Resume
          </h2>
          <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-accent-primary/20 transition-colors cursor-pointer">
            <Upload size={24} className="text-text-secondary/30 mx-auto mb-2" />
            <p className="text-xs text-text-secondary">Upload your primary resume</p>
            <p className="text-[10px] text-text-secondary/50 mt-1">PDF or DOCX, max 5MB</p>
          </div>
        </GlassCard>
      </motion.div>

      {/* Danger zone */}
      <motion.div variants={item}>
        <GlassCard className="border-accent-danger/10">
          <h2 className="text-h3 mb-4 flex items-center gap-2 text-accent-danger">
            <Trash2 size={18} />
            Danger Zone
          </h2>
          <p className="text-xs text-text-secondary mb-4">
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
          <Button variant="danger" size="sm" onClick={handleDeleteAccount}>
            <Trash2 size={14} />
            Delete Account
          </Button>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
