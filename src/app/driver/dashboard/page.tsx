"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Car,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  PlusCircle,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { formatPKR, formatShortDate, formatTime12h } from "@/lib/matching";
import { RoleGate } from "@/components/RoleGate";
import { SeatDots, StatusBadge } from "@/components/Badges";
import type { RideListing } from "@/types/ridemate";

export default function DriverDashboardPage() {
  const {
    state,
    currentUser,
    getRideById,
    getUserById,
    acceptBooking,
    rejectBooking,
    cancelRide,
    completeRide,
    updateRide,
    openConfirm,
  } = useRideMate();

  const [editingRide, setEditingRide] = useState<RideListing | null>(null);
  const [editTime, setEditTime] = useState("");
  const [editFare, setEditFare] = useState(300);
  const [editSeats, setEditSeats] = useState(3);
  const [editNotes, setEditNotes] = useState("");
  const [editError, setEditError] = useState("");

  const myRides = useMemo(() => {
    if (!currentUser) return [];
    return state.rides.filter((r) => r.driverId === currentUser.id);
  }, [state.rides, currentUser]);

  const myRideBookings = useMemo(() => {
    if (!currentUser) return [];
    return state.bookings.filter((b) => b.driverId === currentUser.id);
  }, [state.bookings, currentUser]);

  const pendingRequests = useMemo(
    () => myRideBookings.filter((b) => b.status === "pending"),
    [myRideBookings]
  );

  const stats = useMemo(() => {
    const activeListings = myRides.filter(
      (r) => r.status === "active" || r.status === "full"
    ).length;
    const confirmedPassengers = myRideBookings
      .filter((b) => b.status === "accepted")
      .reduce((acc, b) => acc + b.seatsRequested, 0);
    const estRecovery = myRideBookings
      .filter((b) => b.status === "accepted" || b.status === "completed")
      .reduce((acc, b) => acc + b.totalFare, 0);
    return {
      activeListings,
      pendingCount: pendingRequests.length,
      confirmedPassengers,
      estRecovery,
    };
  }, [myRides, myRideBookings, pendingRequests]);

  const openEditModal = (r: RideListing) => {
    setEditingRide(r);
    setEditTime(r.departureTime);
    setEditFare(r.farePerSeat);
    setEditSeats(r.totalSeats);
    setEditNotes(r.notes);
    setEditError("");
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRide) return;
    const res = updateRide(editingRide.id, {
      departureTime: editTime,
      farePerSeat: Number(editFare),
      totalSeats: Number(editSeats),
      notes: editNotes,
    });
    if (!res.ok) {
      setEditError(res.error || "Could not update ride.");
      return;
    }
    setEditingRide(null);
  };

  return (
    <RoleGate
      allowedRoles={["driver"]}
      title="Driver Dashboard"
      description="Sign in with a Driver demo account (e.g. ali@ridemate.pk) to post rides, manage incoming passenger seat requests, and update open seats."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Hero */}
        <div className="rounded-3xl bg-gradient-to-r from-navy via-slate-900 to-blue-950 p-6 sm:p-8 text-white shadow-elevated flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={currentUser?.avatar || "/images/driver-ali.png"}
              alt={currentUser?.name || "Driver"}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-400/50 shrink-0"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-300">
                Driver Portal
              </p>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                {currentUser?.name}
              </h1>
              <p className="text-sm text-slate-300 mt-0.5">
                {currentUser?.vehicle?.makeModel || "Registered Vehicle"} ·{" "}
                {currentUser?.vehicle?.plateNumber || "ISB-DEMO"}
              </p>
            </div>
          </div>

          <Link
            href="/post-ride"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold shadow-sm w-fit"
          >
            <PlusCircle className="w-4 h-4" /> Post a New Ride
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Active Listings",
              value: stats.activeListings,
              icon: Car,
              tint: "bg-blue-50 text-blue-600",
            },
            {
              label: "Pending Requests",
              value: stats.pendingCount,
              icon: Clock,
              tint: "bg-amber-50 text-amber-600",
            },
            {
              label: "Accepted Seats",
              value: stats.confirmedPassengers,
              icon: Users,
              tint: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Est. Fuel Recovery",
              value: formatPKR(stats.estRecovery),
              icon: Wallet,
              tint: "bg-indigo-50 text-indigo-600",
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

        {/* Incoming Requests Queue */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-navy flex items-center gap-2">
              Incoming Booking Requests
              {pendingRequests.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold bg-amber-100 text-amber-800 rounded-full tabular-nums">
                  {pendingRequests.length} awaiting review
                </span>
              )}
            </h2>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
              All caught up! No pending seat requests right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pendingRequests.map((req) => {
                const passenger = getUserById(req.passengerId);
                const ride = getRideById(req.rideId);
                if (!ride) return null;
                return (
                  <div
                    key={req.id}
                    className="rounded-2xl bg-white border-2 border-amber-200/80 shadow-card p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={passenger?.avatar || "/images/passenger-sara.png"}
                          alt={passenger?.name || "Passenger"}
                          className="w-11 h-11 rounded-full object-cover ring-2 ring-amber-100"
                        />
                        <div>
                          <p className="font-display font-bold text-sm text-navy">
                            {passenger?.name || "Commuter"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {passenger?.affiliation || "Verified Student / Staff"}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status="pending" />
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs space-y-1">
                      <p className="font-bold text-navy">
                        {ride.originName} → {ride.destinationName}
                      </p>
                      <p className="text-slate-600 tabular-nums">
                        {formatShortDate(ride.date)} · {formatTime12h(ride.departureTime)}{" "}
                        · Requested <strong>{req.seatsRequested} seat(s)</strong> (
                        {formatPKR(req.totalFare)})
                      </p>
                      <p className="text-slate-500 italic">
                        &ldquo;{req.pickupNote}&rdquo;
                      </p>
                      <p className="text-[11px] font-semibold text-blue-700">
                        Seats currently open on listing: {ride.availableSeats} /{" "}
                        {ride.totalSeats}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => acceptBooking(req.id)}
                        disabled={ride.availableSeats < req.seatsRequested}
                        className="h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Accept &amp; Deduct Seat
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: "Reject seat request?",
                            message: `Decline ${passenger?.name || "this passenger"}'s request for ${req.seatsRequested} seat(s)? They will receive a notification.`,
                            confirmLabel: "Reject Request",
                            destructive: true,
                            onConfirm: () => rejectBooking(req.id),
                          })
                        }
                        className="h-10 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* My Posted Rides */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-navy">
              My Posted Rides ({myRides.length})
            </h2>
          </div>

          <div className="space-y-4">
            {myRides.map((ride) => {
              const accepted = myRideBookings.filter(
                (b) => b.rideId === ride.id && b.status === "accepted"
              );
              return (
                <div
                  key={ride.id}
                  className="rounded-2xl bg-white border border-slate-200 shadow-card p-5 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusBadge status={ride.status} />
                        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full tabular-nums">
                          {formatShortDate(ride.date)} ·{" "}
                          {formatTime12h(ride.departureTime)}
                        </span>
                        <span className="text-xs font-bold text-blue-600 tabular-nums">
                          {formatPKR(ride.farePerSeat)}/seat
                        </span>
                      </div>
                      <Link
                        href={`/rides/${ride.id}`}
                        className="block font-display font-bold text-lg text-navy hover:text-blue-600 transition-colors"
                      >
                        {ride.originName} → {ride.destinationName}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {ride.corridor} · {ride.distanceKm} km · Pickup: {ride.pickupSpot}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <SeatDots
                        available={ride.availableSeats}
                        total={ride.totalSeats}
                      />
                      {(ride.status === "active" || ride.status === "full") && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditModal(ride)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openConfirm({
                                title: "Mark ride as completed?",
                                message:
                                  "This completes the trip and updates trip history for all confirmed passengers.",
                                confirmLabel: "Mark Completed",
                                onConfirm: () => completeRide(ride.id),
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-xs font-semibold text-emerald-700 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openConfirm({
                                title: "Cancel ride listing?",
                                message:
                                  "All pending and accepted bookings for this ride will be cancelled and affected passengers will be notified.",
                                confirmLabel: "Cancel Ride",
                                destructive: true,
                                onConfirm: () =>
                                  cancelRide(ride.id, "Cancelled by driver"),
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 text-xs font-semibold text-red-700 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Confirmed Roster */}
                  {accepted.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Confirmed Roster:
                      </span>
                      {accepted.map((b) => {
                        const p = getUserById(b.passengerId);
                        return (
                          <span
                            key={b.id}
                            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900"
                          >
                            <img
                              src={p?.avatar || "/images/passenger-sara.png"}
                              alt={p?.name || "Passenger"}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                            {p?.name} · {b.seatsRequested} seat(s)
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Edit Ride Modal */}
        {editingRide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 backdrop-blur-xs p-4">
            <form
              onSubmit={handleSaveEdit}
              className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-elevated p-6 space-y-4 animate-fade-in-up"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-navy">
                  Edit Ride Listing
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingRide(null)}
                  className="p-1 text-slate-400 hover:text-navy cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500">
                {editingRide.originName} → {editingRide.destinationName}
              </p>

              {editError && (
                <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {editError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Departure Time
                  </label>
                  <input
                    type="time"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm text-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Fare Share (PKR)
                  </label>
                  <input
                    type="number"
                    min={50}
                    max={1500}
                    value={editFare}
                    onChange={(e) => setEditFare(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm text-navy"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Total Seat Capacity
                </label>
                <select
                  value={editSeats}
                  onChange={(e) => setEditSeats(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} seat(s)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-navy resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRide(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </RoleGate>
  );
}
