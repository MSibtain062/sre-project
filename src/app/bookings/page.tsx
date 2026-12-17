"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Flag,
  MapPin,
  Search,
  Ticket,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import {
  formatPKR,
  formatRelativeTime,
  formatShortDate,
  formatTime12h,
} from "@/lib/matching";
import { RoleGate } from "@/components/RoleGate";
import { StatusBadge, VerifiedBadge } from "@/components/Badges";
import type { BookingStatus } from "@/types/ridemate";

const TABS: Array<{ id: "all" | BookingStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "accepted", label: "Accepted" },
  { id: "rejected", label: "Rejected" },
  { id: "cancelled", label: "Cancelled" },
  { id: "completed", label: "Completed" },
];

export default function MyBookingsPage() {
  const {
    state,
    currentUser,
    getRideById,
    getUserById,
    cancelBooking,
    openConfirm,
    openReportModal,
  } = useRideMate();

  const [tab, setTab] = useState<"all" | BookingStatus>("all");

  const relevantBookings = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === "driver") {
      return state.bookings.filter((b) => b.driverId === currentUser.id);
    }
    if (currentUser.role === "admin") {
      return state.bookings;
    }
    return state.bookings.filter((b) => b.passengerId === currentUser.id);
  }, [state.bookings, currentUser]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: relevantBookings.length };
    for (const b of relevantBookings) {
      map[b.status] = (map[b.status] || 0) + 1;
    }
    return map;
  }, [relevantBookings]);

  const filtered = useMemo(() => {
    if (tab === "all") return relevantBookings;
    return relevantBookings.filter((b) => b.status === tab);
  }, [relevantBookings, tab]);

  return (
    <RoleGate
      allowedRoles={["passenger", "driver", "admin"]}
      title="My Bookings"
      description="Sign in with a demo account to track pending, accepted, rejected, cancelled, and completed bookings."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Booking Tracker
            </p>
            <h1 className="font-display font-extrabold text-3xl text-navy">
              {currentUser?.role === "driver"
                ? "Bookings on My Rides"
                : currentUser?.role === "admin"
                ? "All Platform Bookings"
                : "My Bookings"}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Track decisions, view pickup notes, or cancel bookings — accepted seats
              restore automatically upon cancellation.
            </p>
          </div>
          {currentUser?.role === "passenger" && (
            <Link
              href="/find-a-ride"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold w-fit"
            >
              <Search className="w-4 h-4" /> Find Another Ride
            </Link>
          )}
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
                  active
                    ? "bg-navy text-white border-navy shadow-xs"
                    : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
                }`}
              >
                {t.label}
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {counts[t.id] || 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bookings List */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-12 text-center space-y-3">
            <span className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
              <Ticket className="w-6 h-6" />
            </span>
            <h2 className="font-display font-bold text-lg text-navy">
              No {tab === "all" ? "" : tab} bookings found
            </h2>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Bookings matching this status will appear here immediately after you
              request, accept, reject, or cancel a seat.
            </p>
            <Link
              href="/rides"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
            >
              Browse active rides <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((booking) => {
              const ride = getRideById(booking.rideId);
              const counterparty = getUserById(
                currentUser?.role === "driver"
                  ? booking.passengerId
                  : booking.driverId
              );
              const canCancel =
                booking.status === "pending" || booking.status === "accepted";

              return (
                <div
                  key={booking.id}
                  className="rounded-2xl bg-white border border-slate-200 shadow-card p-5 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <StatusBadge status={booking.status} />
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                          Updated {formatRelativeTime(booking.updatedAt)}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          #{booking.id}
                        </span>
                      </div>

                      {ride ? (
                        <div>
                          <Link
                            href={`/rides/${ride.id}`}
                            className="font-display font-bold text-lg text-navy hover:text-blue-600 transition-colors"
                          >
                            {ride.originName} → {ride.destinationName}
                          </Link>
                          <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5 flex-wrap tabular-nums">
                            <MapPin className="w-3.5 h-3.5 text-blue-600" />
                            {formatShortDate(ride.date)} ·{" "}
                            {formatTime12h(ride.departureTime)} · {ride.corridor} ·{" "}
                            Pickup: {ride.pickupSpot}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm font-semibold text-slate-500">
                          Ride listing unavailable
                        </p>
                      )}
                    </div>

                    <div className="text-left md:text-right shrink-0">
                      <p className="font-display font-extrabold text-xl text-blue-600 tabular-nums">
                        {formatPKR(booking.totalFare)}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {booking.seatsRequested} seat
                        {booking.seatsRequested > 1 ? "s" : ""} requested
                      </p>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block mb-0.5">
                        Pickup Note
                      </span>
                      <p className="text-slate-700">{booking.pickupNote}</p>
                    </div>
                    {booking.decisionNote && (
                      <div className="rounded-xl bg-blue-50/60 border border-blue-200/70 p-3">
                        <span className="font-bold text-blue-700 uppercase tracking-wider text-[10px] block mb-0.5">
                          Decision / Status Note
                        </span>
                        <p className="text-blue-950">{booking.decisionNote}</p>
                      </div>
                    )}
                  </div>

                  {/* Footer Actions */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={counterparty?.avatar || "/images/driver-ali.png"}
                        alt={counterparty?.name || "User"}
                        className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-navy">
                            {counterparty?.name || "RIDE MATE Member"}
                          </span>
                          {counterparty?.verified && <VerifiedBadge />}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {currentUser?.role === "driver"
                            ? `Passenger · ${counterparty?.phone || ""}`
                            : `Driver · ${counterparty?.vehicle?.makeModel || ""}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {ride && (
                        <Link
                          href={`/rides/${ride.id}`}
                          className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-navy"
                        >
                          Ride Details
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          openReportModal({
                            rideId: booking.rideId,
                            reportedUserId:
                              currentUser?.role === "driver"
                                ? booking.passengerId
                                : booking.driverId,
                            contextLabel: `Booking #${booking.id}`,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-amber-50 hover:text-amber-800 text-xs font-semibold text-slate-600 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" /> Report Issue
                      </button>
                      {canCancel && (
                        <button
                          type="button"
                          onClick={() =>
                            openConfirm({
                              title: "Cancel this booking?",
                              message:
                                booking.status === "accepted"
                                  ? `Cancelling restores ${booking.seatsRequested} seat(s) to the ride listing and notifies the ${
                                      currentUser?.role === "driver"
                                        ? "passenger"
                                        : "driver"
                                    }.`
                                  : "Withdraw this pending booking request?",
                              confirmLabel: "Confirm Cancel",
                              destructive: true,
                              onConfirm: () =>
                                cancelBooking(
                                  booking.id,
                                  `Cancelled by ${currentUser?.name || "user"}`
                                ),
                            })
                          }
                          className="px-3.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-semibold text-red-700 cursor-pointer"
                        >
                          Cancel Booking
                        </button>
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
