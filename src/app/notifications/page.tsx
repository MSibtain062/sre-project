"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Car,
  CheckCheck,
  Flag,
  Info,
  Ticket,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { formatRelativeTime } from "@/lib/matching";
import { RoleGate } from "@/components/RoleGate";
import type { NotificationCategory } from "@/types/ridemate";

export default function NotificationsPage() {
  const {
    state,
    currentUser,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useRideMate();

  const [filter, setFilter] = useState<"all" | "unread" | NotificationCategory>(
    "all"
  );

  const myNotifs = useMemo(() => {
    if (!currentUser) return [];
    return state.notifications.filter((n) => n.userId === currentUser.id);
  }, [state.notifications, currentUser]);

  const filtered = useMemo(() => {
    if (filter === "all") return myNotifs;
    if (filter === "unread") return myNotifs.filter((n) => !n.read);
    return myNotifs.filter((n) => n.category === filter);
  }, [myNotifs, filter]);

  const iconForCategory = (cat: NotificationCategory) => {
    if (cat === "booking") return Ticket;
    if (cat === "ride_update") return Car;
    if (cat === "complaint") return Flag;
    return Info;
  };

  return (
    <RoleGate
      allowedRoles={["passenger", "driver", "admin"]}
      title="Notifications Center"
      description="Sign in with a demo account to see booking confirmations, rejections, cancellations, and ride updates."
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Updates &amp; Alerts
            </p>
            <h1 className="font-display font-extrabold text-3xl text-navy">
              Notifications
            </h1>
            <p className="text-sm text-slate-600 mt-1 tabular-nums">
              {unreadCount} unread alert{unreadCount === 1 ? "" : "s"} for{" "}
              {currentUser?.name}
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-blue-400 text-xs font-semibold text-navy cursor-pointer w-fit"
            >
              <CheckCheck className="w-4 h-4 text-blue-600" />
              Mark all as read
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: "all", label: "All" },
            { id: "unread", label: `Unread (${unreadCount})` },
            { id: "booking", label: "Bookings" },
            { id: "ride_update", label: "Ride Updates" },
            { id: "complaint", label: "Reports" },
            { id: "system", label: "System" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id as typeof filter)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border cursor-pointer transition-all ${
                filter === t.id
                  ? "bg-navy text-white border-navy"
                  : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-12 text-center space-y-2">
            <Bell className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="font-display font-bold text-base text-navy">
              No notifications here
            </p>
            <p className="text-xs text-slate-500">
              Booking approvals, cancellations, and admin updates will show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => {
              const Icon = iconForCategory(n.category);
              return (
                <div
                  key={n.id}
                  onClick={() => !n.read && markNotificationRead(n.id)}
                  className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-4 transition-all cursor-pointer ${
                    n.read
                      ? "bg-white border-slate-200"
                      : "bg-blue-50/70 border-blue-200 shadow-card"
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      n.read
                        ? "bg-slate-100 text-slate-500"
                        : "bg-blue-600 text-white"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display font-bold text-sm text-navy">
                        {!n.read && (
                          <span className="inline-block w-2 h-2 rounded-full bg-blue-600 mr-2 align-middle" />
                        )}
                        {n.title}
                      </p>
                      <span className="text-[11px] text-slate-500 whitespace-nowrap tabular-nums">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {n.message}
                    </p>
                    {n.link && (
                      <Link
                        href={n.link}
                        onClick={() => markNotificationRead(n.id)}
                        className="inline-block text-xs font-semibold text-blue-600 hover:underline pt-1"
                      >
                        Open related page →
                      </Link>
                    )}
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
