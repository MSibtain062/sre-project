"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Flag,
  Info,
  Luggage,
  MapPin,
  Minus,
  Plus,
  Shield,
  Snowflake,
  Star,
  Ticket,
  Users,
  Wallet,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { formatPKR, formatShortDate, formatTime12h } from "@/lib/matching";
import { TwinCitiesMap } from "@/components/TwinCitiesMap";
import {
  DemoAlertNote,
  SeatDots,
  StatusBadge,
  VerifiedBadge,
} from "@/components/Badges";

export default function RideDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    hydrated,
    state,
    currentUser,
    getRideById,
    getUserById,
    requestBooking,
    openReportModal,
    quickDemoLogin,
  } = useRideMate();

  const ride = getRideById(params.id);
  const driver = ride ? getUserById(ride.driverId) : undefined;

  const [seatsRequested, setSeatsRequested] = useState(1);
  const [pickupNote, setPickupNote] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const existingBooking = useMemo(() => {
    if (!ride || !currentUser) return undefined;
    return state.bookings.find(
      (b) =>
        b.rideId === ride.id &&
        b.passengerId === currentUser.id &&
        (b.status === "pending" || b.status === "accepted")
    );
  }, [ride, currentUser, state.bookings]);

  const acceptedPassengers = useMemo(() => {
    if (!ride) return [];
    return state.bookings.filter(
      (b) => b.rideId === ride.id && b.status === "accepted"
    );
  }, [ride, state.bookings]);

  if (!hydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
        Loading ride details...
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-navy">Ride Not Found</h1>
        <p className="text-sm text-slate-600">
          This ride listing may have been reset or removed from local demo storage.
        </p>
        <Link
          href="/rides"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Browse All Rides
        </Link>
      </div>
    );
  }

  const totalCost = seatsRequested * ride.farePerSeat;
  const savings = Math.max(0, ride.soloEstimate - ride.farePerSeat);
  const isOwnRide = currentUser?.id === ride.driverId;
  const canBook =
    ride.status === "active" &&
    ride.availableSeats > 0 &&
    !isOwnRide &&
    !existingBooking;

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError("");
    if (seatsRequested > ride.availableSeats) {
      setBookingError(`Cannot exceed ${ride.availableSeats} available seat(s).`);
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      const res = requestBooking(ride.id, seatsRequested, pickupNote);
      setSubmitting(false);
      if (!res.ok) {
        setBookingError(res.error || "Could not submit seat request.");
        return;
      }
      setPickupNote("");
      router.push("/bookings");
    }, 280);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Breadcrumb Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-navy cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to rides
        </button>

        <button
          type="button"
          onClick={() =>
            openReportModal({
              rideId: ride.id,
              reportedUserId: ride.driverId,
              contextLabel: `${ride.originName} → ${ride.destinationName}`,
            })
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600 px-3 py-1.5 rounded-lg border border-slate-200 bg-white cursor-pointer"
        >
          <Flag className="w-3.5 h-3.5" /> Report Ride / Issue
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Content */}
        <div className="lg:col-span-8 space-y-6">
          {/* Header Card + Map */}
          <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={ride.status} />
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy bg-slate-100 px-3 py-1 rounded-full tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  {formatShortDate(ride.date)} ({ride.date})
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy bg-slate-100 px-3 py-1 rounded-full tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  Departs {formatTime12h(ride.departureTime)}
                </span>
              </div>
              <SeatDots available={ride.availableSeats} total={ride.totalSeats} />
            </div>

            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center pt-1.5 shrink-0">
                <span className="w-3.5 h-3.5 rounded-full border-2 border-blue-600 bg-white" />
                <span className="w-0.5 h-12 bg-gradient-to-b from-blue-600 to-navy my-1 rounded-full" />
                <span className="w-3.5 h-3.5 rounded-full bg-navy" />
              </div>
              <div className="space-y-4 flex-1 min-w-0">
                <div>
                  <h1 className="font-display font-extrabold text-xl sm:text-2xl text-navy">
                    {ride.originName}
                  </h1>
                  <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    Pickup: {ride.pickupSpot}
                  </p>
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-navy">
                    {ride.destinationName}
                  </h2>
                  <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-navy" />
                    Drop-off: {ride.dropoffSpot}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive SVG Route Map */}
            <TwinCitiesMap
              originId={ride.originId}
              destinationId={ride.destinationId}
              corridor={ride.corridor}
              distanceKm={ride.distanceKm}
              durationMin={ride.durationMin}
              stops={ride.stops}
              heightClass="h-[320px]"
            />

            {/* Intermediate Stops */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1">
                Corridor Stops:
              </span>
              {ride.stops.map((stop) => (
                <span
                  key={stop}
                  className="text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full"
                >
                  {stop}
                </span>
              ))}
            </div>
          </div>

          {/* Ride Amenities & Fare Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-5 space-y-4">
              <h3 className="font-display font-bold text-base text-navy">
                Driver Notes &amp; Preferences
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{ride.notes}</p>
              <div className="flex flex-wrap gap-2">
                {ride.acAvailable && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                    <Snowflake className="w-3.5 h-3.5" /> AC Cabin
                  </span>
                )}
                {ride.womenFriendly && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <Shield className="w-3.5 h-3.5" /> Women-Friendly
                  </span>
                )}
                {ride.luggageAllowed && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    <Luggage className="w-3.5 h-3.5" /> Backpack / Bag OK
                  </span>
                )}
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <span>
                  Cancellation policy (demo): Free cancellation before departure.
                  Confirmed seats are restored immediately to the ride listing.
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-5 space-y-3.5">
              <h3 className="font-display font-bold text-base text-navy flex items-center gap-2">
                <Wallet className="w-4 h-4 text-blue-600" />
                Fare-Sharing Breakdown
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Typical solo cab / ride-hail</span>
                  <span className="line-through tabular-nums">
                    {formatPKR(ride.soloEstimate)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated fuel &amp; toll split</span>
                  <span className="font-semibold text-navy tabular-nums">
                    {formatPKR(ride.farePerSeat)} / seat
                  </span>
                </div>
                <div className="flex justify-between text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl font-semibold">
                  <span>Your Savings per Seat</span>
                  <span className="tabular-nums">
                    {formatPKR(savings)} (
                    {Math.round((savings / Math.max(1, ride.soloEstimate)) * 100)}%)
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Sample fuel-sharing calculation for demo illustration only — no online
                payments are collected.
              </p>
            </div>
          </div>

          {/* Driver Profile & Vehicle Card */}
          {driver && (
            <div className="rounded-3xl bg-white border border-slate-200 shadow-card overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-5 bg-slate-100">
                  <img
                    src={ride.vehiclePhoto || driver.vehicle?.photo || "/images/car-corolla.png"}
                    alt={driver.vehicle?.makeModel || "Driver vehicle"}
                    className="w-full h-56 md:h-full object-cover"
                  />
                </div>
                <div className="md:col-span-7 p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={driver.avatar}
                        alt={driver.name}
                        className="w-14 h-14 rounded-full object-cover ring-2 ring-blue-100"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display font-bold text-lg text-navy">
                            {driver.name}
                          </h3>
                          {driver.verified && <VerifiedBadge label="Demo Verified" />}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {driver.affiliation}
                        </p>
                        <div className="flex items-center gap-3 text-xs mt-1">
                          <span className="inline-flex items-center gap-1 font-bold text-amber-600 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {driver.rating.toFixed(2)}
                          </span>
                          <span className="text-slate-500 tabular-nums">
                            {driver.totalTrips} completed demo trips
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{driver.bio}</p>

                  {driver.vehicle && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100 text-xs">
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-slate-400 block">Vehicle</span>
                        <span className="font-bold text-navy flex items-center gap-1 mt-0.5">
                          <Car className="w-3.5 h-3.5 text-blue-600" />
                          {driver.vehicle.makeModel}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-slate-400 block">Color / Year</span>
                        <span className="font-bold text-navy mt-0.5 block">
                          {driver.vehicle.color} · {driver.vehicle.year}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-slate-400 block">Plate (Demo)</span>
                        <span className="font-bold text-navy mt-0.5 block font-mono">
                          {driver.vehicle.plateNumber}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Booking Panel */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-elevated p-6 space-y-5">
            <div className="flex items-end justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Fare Share
                </p>
                <p className="font-display font-extrabold text-3xl text-blue-600 tabular-nums leading-none mt-1">
                  {formatPKR(ride.farePerSeat)}
                </p>
                <p className="text-xs text-slate-500 mt-1">per seat</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-500">Open Seats</p>
                <p
                  className={`font-display font-extrabold text-2xl tabular-nums mt-0.5 ${
                    ride.availableSeats > 0 ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {ride.availableSeats} / {ride.totalSeats}
                </p>
              </div>
            </div>

            {existingBooking ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" />
                    Seat Request Active ({existingBooking.status})
                  </div>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    You requested {existingBooking.seatsRequested} seat(s) totaling{" "}
                    {formatPKR(existingBooking.totalFare)}.
                  </p>
                </div>
                <Link
                  href="/bookings"
                  className="w-full h-11 rounded-xl bg-navy hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <Ticket className="w-4 h-4" /> Manage in My Bookings
                </Link>
              </div>
            ) : isOwnRide ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 text-xs text-blue-900 leading-relaxed">
                  You are the driver of this listing. Manage incoming passenger requests
                  and seats from your Driver Dashboard.
                </div>
                <Link
                  href="/driver/dashboard"
                  className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center"
                >
                  Open Driver Dashboard
                </Link>
              </div>
            ) : ride.status !== "active" || ride.availableSeats === 0 ? (
              <div className="rounded-2xl bg-slate-100 border border-slate-200 p-4 text-center space-y-2">
                <p className="font-bold text-sm text-navy">
                  {ride.status === "cancelled"
                    ? "This ride was cancelled"
                    : ride.status === "completed"
                    ? "This trip has completed"
                    : "All seats are currently booked"}
                </p>
                <p className="text-xs text-slate-600">
                  Check other departures along {ride.corridor}.
                </p>
                <Link
                  href="/rides"
                  className="inline-block mt-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  Browse similar rides →
                </Link>
              </div>
            ) : !currentUser ? (
              <div className="space-y-3">
                <DemoAlertNote text="Sign in with a demo account to request seats on this ride." />
                <button
                  type="button"
                  onClick={() => quickDemoLogin("passenger")}
                  className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer"
                >
                  Instant Login as Sara (Passenger)
                </button>
                <Link
                  href="/login"
                  className="w-full h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center"
                >
                  Go to Login Page
                </Link>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-4">
                {bookingError && (
                  <div className="px-3 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                    {bookingError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Select Seats to Request (Max {ride.availableSeats})
                  </label>
                  <div className="flex items-center justify-between p-2 rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => setSeatsRequested((s) => Math.max(1, s - 1))}
                      disabled={seatsRequested <= 1}
                      className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-navy disabled:opacity-40 cursor-pointer"
                      aria-label="Decrease seats"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-display font-extrabold text-lg text-navy tabular-nums flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-blue-600" />
                      {seatsRequested} seat{seatsRequested > 1 ? "s" : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSeatsRequested((s) => Math.min(ride.availableSeats, s + 1))
                      }
                      disabled={seatsRequested >= ride.availableSeats}
                      className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-navy disabled:opacity-40 cursor-pointer"
                      aria-label="Increase seats"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Pickup Note for Driver (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={pickupNote}
                    onChange={(e) => setPickupNote(e.target.value)}
                    placeholder={`e.g. Waiting near ${ride.pickupSpot}...`}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between text-sm">
                  <span className="text-slate-600 font-medium">Total Fare Share</span>
                  <span className="font-display font-extrabold text-lg text-navy tabular-nums">
                    {formatPKR(totalCost)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!canBook || submitting}
                  className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
                >
                  {submitting
                    ? "Sending Request..."
                    : `Request ${seatsRequested} Seat${seatsRequested > 1 ? "s" : ""}`}
                </button>
              </form>
            )}

            <p className="text-[11px] text-center text-slate-400">
              Seats are deducted once the driver accepts your request in the Driver
              Dashboard.
            </p>
          </div>

          {/* Confirmed Co-Passengers */}
          {acceptedPassengers.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Confirmed Co-Passengers ({acceptedPassengers.length})
              </p>
              <div className="space-y-2">
                {acceptedPassengers.map((b) => {
                  const p = getUserById(b.passengerId);
                  return (
                    <div key={b.id} className="flex items-center gap-2.5">
                      <img
                        src={p?.avatar || "/images/passenger-sara.png"}
                        alt={p?.name || "Passenger"}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-navy truncate">
                          {p?.name || "Commuter"}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {b.seatsRequested} seat(s) confirmed
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
