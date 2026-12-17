"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  Flag,
  Search,
  Ticket,
  User,
  Wallet,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { formatPKR, formatShortDate, formatTime12h } from "@/lib/matching";
import { RoleGate } from "@/components/RoleGate";
import { StatusBadge, VerifiedBadge } from "@/components/Badges";
import { RideCard } from "@/components/RideCard";

export default function PassengerDashboardPage() {
  const {
    state,
    currentUser,
    unreadCount,
    getRideById,
    getUserById,
    cancelBooking,
    openConfirm,
    openReportModal,
  } = useRideMate();

  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    return state.bookings.filter((b) => b.passengerId === currentUser.id);
  }, [state.bookings, currentUser]);

  const upcomingBookings = useMemo(
    () =>
      myBookings.filter(
        (b) => b.status === "accepted" || b.status === "pending"
      ),
    [myBookings]
  );

  const stats = useMemo(() => {
    const accepted = myBookings.filter((b) => b.status === "accepted").length;
    const pending = myBookings.filter((b) => b.status === "pending").length;
    const completed = myBookings.filter((b) => b.status === "completed").length;
    const saved = myBookings
      .filter((b) => b.status === "accepted" || b.status === "completed")
      .reduce((acc, b) => {
        const r = getRideById(b.rideId);
        if (!r) return acc;
        return acc + Math.max(0, r.soloEstimate - r.farePerSeat) * b.seatsRequested;
      }, 0);
    return { accepted, pending, completed, saved };
  }, [myBookings, getRideById]);

  const recommendedRides = useMemo(
    () =>
      state.rides
        .filter((r) => r.status === "active" && r.availableSeats > 0)
        .slice(0, 3),
    [state.rides]
  );

  return (
    <RoleGate
      allowedRoles={["passenger", "admin"]}
      title="Passenger Dashboard"
      description="Sign in with a Passenger demo account (e.g. sara@ridemate.pk) to view upcoming carpools, pending seat requests, and Twin Cities ride matches."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Header */}
        <div className="rounded-3xl bg-gradient-to-r from-navy via-slate-900 to-blue-950 p-6 sm:p-8 text-white shadow-elevated flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={currentUser?.avatar || "/images/passenger-sara.png"}
              alt={currentUser?.name || "Passenger"}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-400/50 shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                  Welcome back, {currentUser?.name.split(" ")[0]}
                </h1>
                {currentUser?.verified && <VerifiedBadge label="Verified" />}
              </div>
              <p className="text-sm text-slate-300 mt-1">
                {currentUser?.affiliation} · {currentUser?.area}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/find-a-ride"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors"
            >
              <Search className="w-4 h-4" /> Find a Ride
            </Link>
            <Link
              href="/bookings"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold"
            >
              <Ticket className="w-4 h-4" /> My Bookings
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Upcoming Confirmed",
              value: stats.accepted,
              icon: CheckCircle2,
              tint: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Pending Requests",
              value: stats.pending,
              icon: Clock,
              tint: "bg-amber-50 text-amber-600",
            },
            {
              label: "Completed Rides",
              value: stats.completed,
              icon: Ticket,
              tint: "bg-slate-100 text-slate-700",
            },
            {
              label: "Est. Savings vs Solo",
              value: formatPKR(stats.saved),
              icon: Wallet,
              tint: "bg-blue-50 text-blue-600",
            },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-2xl bg-white border border-slate-200 shadow-card p-5 flex items-center gap-4"
            >
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${k.tint}`}
              >
                <k.icon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="font-display font-extrabold text-2xl text-navy tabular-nums truncate">
                  {k.value}
                </p>
                <p className="text-xs font-medium text-slate-500">{k.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            {
              href: "/rides",
              label: "Browse All Rides",
              desc: "Filter by time & fare",
              icon: Search,
            },
            {
              href: "/notifications",
              label: `Notifications (${unreadCount})`,
              desc: "Booking decisions & alerts",
              icon: Bell,
            },
            {
              href: "/profile",
              label: "Edit Profile",
              desc: "Phone, campus & area",
              icon: User,
            },
            {
              action: () => openReportModal({ contextLabel: "Passenger Support" }),
              label: "Report an Issue",
              desc: "Submit complaint to Admin",
              icon: Flag,
            },
          ].map((item) =>
            item.href ? (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-card p-4 flex items-center gap-3 transition-all"
              >
                <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-navy truncate">{item.label}</p>
                  <p className="text-[11px] text-slate-500 truncate">{item.desc}</p>
                </div>
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-card p-4 flex items-center gap-3 text-left transition-all cursor-pointer"
              >
                <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-navy truncate">{item.label}</p>
                  <p className="text-[11px] text-slate-500 truncate">{item.desc}</p>
                </div>
              </button>
            )
          )}
        </div>

        {/* Upcoming Bookings Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-navy">
              Upcoming &amp; Pending Bookings
            </h2>
            <Link
              href="/bookings"
              className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              View all ({myBookings.length}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-navy">
                No upcoming seat requests yet
              </p>
              <p className="text-xs text-slate-500">
                Search available rides across Islamabad and Rawalpindi to request your
                next commute.
              </p>
              <Link
                href="/find-a-ride"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 text-white text-xs font-semibold"
              >
                Find a Ride <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingBookings.map((b) => {
                const ride = getRideById(b.rideId);
                const driver = getUserById(b.driverId);
                if (!ride) return null;
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl bg-white border border-slate-200 shadow-card p-5 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={b.status} />
                      <span className="text-xs font-bold text-blue-600 tabular-nums">
                        {formatPKR(b.totalFare)} ({b.seatsRequested} seat
                        {b.seatsRequested > 1 ? "s" : ""})
                      </span>
                    </div>

                    <div>
                      <p className="font-display font-bold text-base text-navy">
                        {ride.originName} → {ride.destinationName}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {formatShortDate(ride.date)} · {formatTime12h(ride.departureTime)}{" "}
                        · {ride.corridor}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={driver?.avatar || "/images/driver-ali.png"}
                          alt={driver?.name || "Driver"}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-navy truncate">
                            {driver?.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {driver?.vehicle?.makeModel}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          href={`/rides/${ride.id}`}
                          className="text-xs font-semibold text-blue-600 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg"
                        >
                          Details
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            openConfirm({
                              title: "Cancel this booking?",
                              message:
                                b.status === "accepted"
                                  ? "Cancelling this confirmed booking will immediately restore the seat(s) to the driver's ride listing and notify the driver."
                                  : "Withdraw your pending seat request?",
                              confirmLabel: "Cancel Booking",
                              destructive: true,
                              onConfirm: () =>
                                cancelBooking(b.id, "Cancelled from Passenger Dashboard"),
                            })
                          }
                          className="text-xs font-semibold text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recommended Rides */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-navy">
              Recommended Twin Cities Rides
            </h2>
            <Link
              href="/rides"
              className="text-xs font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              See all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recommendedRides.map((r) => (
              <RideCard key={r.id} ride={r} driver={getUserById(r.driverId)} compact />
            ))}
          </div>
        </section>
      </div>
    </RoleGate>
  );
}
