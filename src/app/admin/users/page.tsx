"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  tier: string;
  subscriptionStatus: string | null;
  subscriptionStart: string | null;
  createdAt: string;
  scans: number;
  tailored: number;
  applications: number;
  resumes: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1, limit: 50, total: 0, totalPages: 0,
  });
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "50",
        ...(search && { search }),
        ...(tierFilter && { tier: tierFilter }),
      });

      const res = await fetch(`/api/admin/users?${params}`);
      if (res.status === 403) {
        router.push("/dashboard");
        return;
      }
      const data = await res.json();
      setUsers(data.users);
      setPagination(data.pagination);
    } catch {
      // Error silently
    } finally {
      setLoading(false);
    }
  }, [search, tierFilter, router]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-slate-200">
      {/* Header */}
      <div className="border-b border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-100">User Management</h1>
            <p className="text-xs text-slate-500 mt-1">
              {pagination.total} total users
            </p>
          </div>
          <a
            href="/admin"
            className="text-sm text-slate-400 hover:text-white transition"
          >
            ← Admin Dashboard
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchUsers()}
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 placeholder:text-slate-500 outline-none focus:border-blue-500/50 w-72"
          />
          <select
            value={tierFilter}
            onChange={(e) => {
              setTierFilter(e.target.value);
            }}
            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-slate-200 outline-none focus:border-blue-500/50"
          >
            <option value="">All Tiers</option>
            <option value="FREE">Free</option>
            <option value="SMART">Smart</option>
            <option value="INTELLIGENCE">Intelligence</option>
          </select>
          <button
            onClick={() => fetchUsers()}
            className="bg-blue-500/20 text-blue-400 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-500/30 transition"
          >
            Search
          </button>
        </div>

        {/* Table */}
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-white/[0.06]">
                  <th className="px-6 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Tier</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-center">Resumes</th>
                  <th className="px-4 py-3 font-medium text-center">Scans</th>
                  <th className="px-4 py-3 font-medium text-center">Tailored</th>
                  <th className="px-4 py-3 font-medium text-center">Apps</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                      <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                      No users found
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b border-white/[0.03] hover:bg-white/[0.02] transition"
                    >
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/20 to-emerald-500/20 flex items-center justify-center text-xs font-bold text-blue-400">
                            {(u.name || u.email)[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-slate-200 text-sm">
                              {u.name || "—"}
                            </div>
                            <div className="text-xs text-slate-500">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded ${
                            u.tier === "INTELLIGENCE"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : u.tier === "SMART"
                              ? "bg-blue-500/10 text-blue-400"
                              : "bg-slate-500/10 text-slate-400"
                          }`}
                        >
                          {u.tier}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {u.subscriptionStatus === "ACTIVE" ? (
                          <span className="text-xs text-emerald-400">Active</span>
                        ) : u.subscriptionStatus === "CANCELLED" ? (
                          <span className="text-xs text-amber-400">Cancelled</span>
                        ) : (
                          <span className="text-xs text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center text-slate-400">{u.resumes}</td>
                      <td className="px-4 py-3 text-center text-slate-400">{u.scans}</td>
                      <td className="px-4 py-3 text-center text-slate-400">{u.tailored}</td>
                      <td className="px-4 py-3 text-center text-slate-400">{u.applications}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                        {new Date(u.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-white/[0.04] flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => fetchUsers(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-3 py-1.5 text-xs rounded bg-white/5 text-slate-400 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>
                <button
                  onClick={() => fetchUsers(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-3 py-1.5 text-xs rounded bg-white/5 text-slate-400 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
