import React from "react";
import { CheckCircle2, Shield, UserCheck, Car, ShieldAlert, Armchair } from "lucide-react";
import type { BookingStatus, ComplaintStatus, RideStatus, UserRole } from "@/types/ridemate";

export function StatusBadge({
  status,
}: {
  status: BookingStatus | RideStatus | ComplaintStatus | "suspended" | "active";
}) {
  const styles: Record<string, string> = {
    accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    investigating: "bg-blue-50 text-blue-700 border-blue-200",
    full: "bg-slate-100 text-slate-700 border-slate-300",
    completed: "bg-slate-100 text-slate-700 border-slate-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
    open: "bg-amber-50 text-amber-700 border-amber-200",
    suspended: "bg-red-50 text-red-700 border-red-200",
  };

  const labels: Record<string, string> = {
    accepted: "Accepted",
    active: "Active",
    resolved: "Resolved",
    pending: "Pending",
    investigating: "Investigating",
    full: "Seats Full",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled",
    open: "Open",
    suspended: "Suspended",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
        styles[status] || "bg-slate-100 text-slate-700 border-slate-200"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === "accepted" || status === "active" || status === "resolved"
            ? "bg-emerald-500"
            : status === "pending" || status === "open"
            ? "bg-amber-500"
            : status === "investigating"
            ? "bg-blue-500"
            : status === "rejected" || status === "cancelled" || status === "suspended"
            ? "bg-red-500"
            : "bg-slate-500"
        }`}
      />
      {labels[status] || status}
    </span>
  );
}

export function VerifiedBadge({ label = "Verified" }: { label?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap"
      title="Demo verification indicator"
    >
      <CheckCircle2 className="w-3 h-3 shrink-0" />
      {label}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-navy text-white whitespace-nowrap">
        <Shield className="w-3 h-3" /> Admin
      </span>
    );
  }
  if (role === "driver") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
        <Car className="w-3 h-3" /> Driver
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
      <UserCheck className="w-3 h-3" /> Passenger
    </span>
  );
}

export function SeatDots({
  available,
  total,
}: {
  available: number;
  total: number;
}) {
  const safeTotal = Math.max(1, Math.min(6, total));
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 tabular-nums">
      <Armchair className="w-3.5 h-3.5 text-slate-400" />
      <span className="flex items-center gap-0.5">
        {Array.from({ length: safeTotal }).map((_, i) => (
          <span
            key={i}
            className={`w-2 h-2 rounded-full ${
              i < available ? "bg-blue-600" : "bg-slate-200"
            }`}
          />
        ))}
      </span>
      <span className="ml-0.5 font-semibold text-slate-800">
        {available}/{total}
      </span>
    </span>
  );
}

export function DemoAlertNote({
  text = "Demonstration data only — bookings, payments, and verifications are simulated locally in your browser.",
}: {
  text?: string;
}) {
  return (
    <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-blue-50/80 border border-blue-200/80 text-xs text-blue-900">
      <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
      <span>{text}</span>
    </div>
  );
}
