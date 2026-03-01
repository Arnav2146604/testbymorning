"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  ScanLine,
  Wand2,
  Briefcase,
  KanbanSquare,
  BarChart3,
  User,
  CreditCard,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  FileText,
  FolderOpen,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/resumes", label: "My Resumes", icon: FolderOpen },
  { href: "/dashboard/scan", label: "ATS Scanner", icon: ScanLine, tier: "FREE" },
  { href: "/dashboard/tailor", label: "Smart Tailoring", icon: Wand2, tier: "SMART" },
  { href: "/dashboard/cover-letters", label: "Cover Letters", icon: FileText, tier: "SMART" },
  { href: "/dashboard/jobs", label: "Job Feed", icon: Briefcase, tier: "INTELLIGENCE" },
  { href: "/dashboard/applications", label: "Applications", icon: KanbanSquare, tier: "INTELLIGENCE" },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, tier: "INTELLIGENCE" },
];

const bottomItems = [
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/upgrade", label: "Upgrade", icon: CreditCard },
];

const tierLabels: Record<string, string> = {
  FREE: "Free",
  SMART: "Smart",
  INTELLIGENCE: "Intelligence",
};

const tierColors: Record<string, string> = {
  FREE: "text-text-secondary",
  SMART: "text-accent-primary",
  INTELLIGENCE: "text-accent-secondary",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const userTier = (session?.user as any)?.tier || "FREE";

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  function isLocked(tier?: string) {
    if (!tier) return false;
    const hierarchy = ["FREE", "SMART", "INTELLIGENCE"];
    return hierarchy.indexOf(userTier) < hierarchy.indexOf(tier);
  }

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-6 border-b border-white/[0.06]">
        <Link href="/" className="flex items-center gap-2">
          <Sparkles size={20} className="text-accent-primary" />
          <span className="text-lg font-bold gradient-text">hiredbymorning</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const locked = isLocked(item.tier);
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={locked ? "/dashboard/upgrade" : item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group ${
                active
                  ? "bg-accent-primary/10 text-accent-primary"
                  : locked
                    ? "text-text-secondary/40 hover:text-text-secondary/60"
                    : "text-text-secondary hover:text-text-primary hover:bg-white/[0.03]"
              }`}
            >
              <item.icon size={18} />
              <span className="flex-1">{item.label}</span>
              {locked && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-text-secondary/60">
                  {tierLabels[item.tier!]}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-white/[0.06] space-y-1">
        {bottomItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                active
                  ? "bg-accent-primary/10 text-accent-primary"
                  : "text-text-secondary hover:text-text-primary hover:bg-white/[0.03]"
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-text-secondary hover:text-accent-danger hover:bg-accent-danger/5 transition-all"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 left-0 border-r border-white/[0.06] bg-bg-primary/80 backdrop-blur-xl z-30">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed inset-y-0 left-0 w-64 flex flex-col border-r border-white/[0.06] bg-bg-primary z-50 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between h-16 px-4 lg:px-8 border-b border-white/[0.06] bg-bg-primary/80 backdrop-blur-xl">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 text-text-secondary hover:text-text-primary transition-colors"
          >
            <Menu size={20} />
          </button>

          <div className="flex-1" />

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/[0.03] transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-xs font-bold text-white">
                {session?.user?.name?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-medium text-text-primary">{session?.user?.name || "User"}</p>
                <p className={`text-[10px] font-medium ${tierColors[userTier]}`}>
                  {tierLabels[userTier]} tier
                </p>
              </div>
              <ChevronDown size={14} className="text-text-secondary" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-48 glass-card rounded-xl p-2 z-50"
                >
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-white/[0.05] transition-colors"
                  >
                    <User size={14} /> Profile
                  </Link>
                  <Link
                    href="/dashboard/upgrade"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-white/[0.05] transition-colors"
                  >
                    <CreditCard size={14} /> Upgrade
                  </Link>
                  <hr className="my-1 border-white/[0.06]" />
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-text-secondary hover:text-accent-danger hover:bg-accent-danger/5 transition-colors"
                  >
                    <LogOut size={14} /> Sign out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8 max-w-[1400px]">{children}</main>
      </div>
    </div>
  );
}
