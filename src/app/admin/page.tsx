"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Ban,
  Car,
  CheckCircle2,
  Flag,
  LayoutDashboard,
  RotateCcw,
  Search,
  ShieldCheck,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { formatPKR, formatRelativeTime, formatShortDate, formatTime12h } from "@/lib/matching";
import { RoleGate } from "@/components/RoleGate";
import { RoleBadge, StatusBadge, VerifiedBadge } from "@/components/Badges";
import type { ComplaintStatus, UserRole } from "@/types/ridemate";

type AdminTab = "overview" | "users" | "rides" | "complaints";

export default function AdminDashboardPage() {
  const {
    state,
    getUserById,
    getRideById,
    toggleUserVerified,
    toggleUserStatus,
    adminCancelRide,
    updateComplaintStatus,
    openConfirm,
    resetDemoData,
  } = useRideMate();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [resolutionDrafts, setResolutionDrafts] = useState<Record<string, string>>({});

  const metrics = useMemo(() => {
    const activeRides = state.rides.filter((r) => r.status === "active").length;
    const openComplaints = state.complaints.filter(
      (c) => c.status !== "resolved"
    ).length;
    const totalShared = state.bookings
      .filter((b) => b.status === "accepted" || b.status === "completed")
      .reduce((acc, b) => acc + b.totalFare, 0);
    return {
      totalUsers: state.users.length,
      activeRides,
      totalBookings: state.bookings.length,
      openComplaints,
      totalShared,
    };
  }, [state]);

  const bookingChartData = useMemo(() => {
    const statuses = ["pending", "accepted", "completed", "rejected", "cancelled"] as const;
    const colors: Record<string, string> = {
      pending: "#D97706",
      accepted: "#059669",
      completed: "#475569",
      rejected: "#DC2626",
      cancelled: "#94A3B8",
    };
    return statuses.map((s) => ({
      name: s.charAt(0).toUpperCase() + s.slice(1),
      count: state.bookings.filter((b) => b.status === s).length,
      color: colors[s],
    }));
  }, [state.bookings]);

  const corridorChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of state.rides) {
      map.set(r.corridor, (map.get(r.corridor) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, rides]) => ({
        name: name.replace(" / Srinagar Hwy", "").replace(" Corridor", ""),
        rides,
      }))
      .sort((a, b) => b.rides - a.rides)
      .slice(0, 6);
  }, [state.rides]);

  const filteredUsers = useMemo(() => {
    return state.users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (userSearch.trim()) {
        const q = userSearch.toLowerCase();
        return (
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.area.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [state.users, roleFilter, userSearch]);

  return (
    <RoleGate
      allowedRoles={["admin"]}
      title="Administrator Dashboard"
      description="Sign in as the demo Administrator (admin@ridemate.pk / admin123) to manage users, monitor ride listings, review complaints, and inspect Twin Cities analytics."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Platform Operations (Demo)
            </p>
            <h1 className="font-display font-extrabold text-3xl text-navy">
              Administrator Dashboard
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Monitor Islamabad &amp; Rawalpindi carpool listings, demo accounts, and
              commuter complaints.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openConfirm({
                title: "Reset All Demo Data?",
                message:
                  "Restore all users, rides, bookings, complaints, and notifications back to the clean initial dataset.",
                confirmLabel: "Reset Demo",
                destructive: true,
                onConfirm: resetDemoData,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-red-300 text-xs font-semibold text-slate-700 hover:text-red-600 cursor-pointer w-fit"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: "Demo Users", value: metrics.totalUsers, icon: Users, tint: "bg-blue-50 text-blue-600" },
            { label: "Active Rides", value: metrics.activeRides, icon: Car, tint: "bg-emerald-50 text-emerald-600" },
            { label: "Total Bookings", value: metrics.totalBookings, icon: Ticket, tint: "bg-indigo-50 text-indigo-600" },
            { label: "Open Complaints", value: metrics.openComplaints, icon: Flag, tint: "bg-amber-50 text-amber-600" },
            { label: "PKR Shared", value: formatPKR(metrics.totalShared), icon: Wallet, tint: "bg-slate-100 text-slate-700" },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-2xl bg-white border border-slate-200 shadow-card p-4 space-y-2"
            >
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${k.tint}`}>
                <k.icon className="w-4 h-4" />
              </span>
              <div>
                <p className="font-display font-extrabold text-xl text-navy tabular-nums">
                  {k.value}
                </p>
                <p className="text-[11px] font-medium text-slate-500">{k.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
          {[
            { id: "overview" as const, label: "Overview & Charts", icon: LayoutDashboard },
            { id: "users" as const, label: `Users (${state.users.length})`, icon: Users },
            { id: "rides" as const, label: `Rides (${state.rides.length})`, icon: Car },
            { id: "complaints" as const, label: `Complaints (${metrics.openComplaints} open)`, icon: Flag },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                tab === t.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-navy"
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-4">
              <div>
                <h2 className="font-display font-bold text-lg text-navy">
                  Bookings by Status
                </h2>
                <p className="text-xs text-slate-500">
                  Live distribution across all localStorage demo bookings.
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={48}>
                      {bookingChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-4">
              <div>
                <h2 className="font-display font-bold text-lg text-navy">
                  Listings by Twin Cities Corridor
                </h2>
                <p className="text-xs text-slate-500">
                  Demand density along major Islamabad &amp; Rawalpindi arteries.
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={corridorChartData}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={125} tick={{ fontSize: 11, fill: "#334155" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="rides" fill="#2563EB" radius={[0, 8, 8, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {tab === "users" && (
          <div className="rounded-3xl bg-white border border-slate-200 shadow-card overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, or sector..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 text-xs text-navy"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {(["all", "passenger", "driver", "admin"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoleFilter(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      roleFilter === r
                        ? "bg-navy text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Area &amp; Affiliation</th>
                    <th className="py-3 px-4">Verification</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={u.avatar}
                            alt={u.name}
                            className="w-9 h-9 rounded-full object-cover shrink-0"
                          />
                          <div>
                            <p className="font-bold text-navy">{u.name}</p>
                            <p className="text-[11px] text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-700">{u.area}</p>
                        <p className="text-[11px] text-slate-500">{u.affiliation}</p>
                      </td>
                      <td className="py-3 px-4">
                        {u.verified ? (
                          <VerifiedBadge />
                        ) : (
                          <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={u.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleUserVerified(u.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 text-[11px] font-semibold text-slate-700 cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {u.verified ? "Unverify" : "Verify"}
                          </button>
                          {u.role !== "admin" && (
                            <button
                              type="button"
                              onClick={() => toggleUserStatus(u.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                                u.status === "active"
                                  ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                                  : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              <Ban className="w-3 h-3" />
                              {u.status === "active" ? "Suspend" : "Restore"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* RIDES TAB */}
        {tab === "rides" && (
          <div className="rounded-3xl bg-white border border-slate-200 shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Route</th>
                    <th className="py-3 px-4">Driver</th>
                    <th className="py-3 px-4">Schedule</th>
                    <th className="py-3 px-4">Seats / Fare</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {state.rides.map((r) => {
                    const driver = getUserById(r.driverId);
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <Link
                            href={`/rides/${r.id}`}
                            className="font-bold text-navy hover:text-blue-600"
                          >
                            {r.originName} → {r.destinationName}
                          </Link>
                          <p className="text-[11px] text-slate-500">{r.corridor}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-700">
                            {driver?.name || "Unknown"}
                          </span>
                        </td>
                        <td className="py-3 px-4 tabular-nums text-slate-600">
                          {formatShortDate(r.date)} · {formatTime12h(r.departureTime)}
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          <span className="font-bold text-blue-600">
                            {formatPKR(r.farePerSeat)}
                          </span>{" "}
                          <span className="text-slate-500">
                            ({r.availableSeats}/{r.totalSeats} open)
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={r.status} />
                        </td>
                        <td className="py-3 px-4 text-right">
                          {r.status === "active" || r.status === "full" ? (
                            <button
                              type="button"
                              onClick={() =>
                                openConfirm({
                                  title: "Remove / Cancel Ride Listing?",
                                  message:
                                    "Cancel this ride as Administrator and notify all booked passengers?",
                                  confirmLabel: "Cancel Listing",
                                  destructive: true,
                                  onConfirm: () => adminCancelRide(r.id),
                                })
                              }
                              className="px-3 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold hover:bg-red-100 cursor-pointer"
                            >
                              Cancel Ride
                            </button>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* COMPLAINTS TAB */}
        {tab === "complaints" && (
          <div className="space-y-4">
            {state.complaints.map((c) => {
              const reporter = getUserById(c.reporterId);
              const ride = c.reportedRideId ? getRideById(c.reportedRideId) : undefined;
              const draft = resolutionDrafts[c.id] ?? c.resolutionNote ?? "";

              return (
                <div
                  key={c.id}
                  className="rounded-2xl bg-white border border-slate-200 shadow-card p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center flex-wrap gap-2">
                        <StatusBadge status={c.status} />
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                          {c.category}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          Submitted {formatRelativeTime(c.createdAt)}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-navy">
                        {c.subject}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Reported by <strong>{reporter?.name || "Demo User"}</strong>
                        {ride && ` · Route: ${ride.originName} → ${ride.destinationName}`}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 leading-relaxed">
                    {c.description}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-7">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Admin Resolution Note (Sent to Reporter)
                      </label>
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) =>
                          setResolutionDrafts((prev) => ({
                            ...prev,
                            [c.id]: e.target.value,
                          }))
                        }
                        placeholder="Add review outcome or follow-up message..."
                        className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs text-navy"
                      />
                    </div>
                    <div className="md:col-span-5 flex flex-wrap gap-2 md:justify-end">
                      {(["open", "investigating", "resolved"] as ComplaintStatus[]).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateComplaintStatus(c.id, st, draft)}
                            className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold capitalize cursor-pointer transition-colors ${
                              c.status === st
                                ? st === "resolved"
                                  ? "bg-emerald-600 text-white"
                                  : st === "investigating"
                                  ? "bg-blue-600 text-white"
                                  : "bg-amber-500 text-white"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                          >
                            {st === "resolved" && <CheckCircle2 className="w-3.5 h-3.5" />}
                            {st}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </RoleGate>
  );
}
