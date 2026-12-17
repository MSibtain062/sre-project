"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  Info,
  Luggage,
  MapPin,
  PlusCircle,
  Shield,
  Snowflake,
  Users,
  Wallet,
} from "lucide-react";
import {
  TWIN_CITY_LOCATIONS,
  calculateRouteMetrics,
  getLocationById,
} from "@/data/locations";
import { useRideMate } from "@/context/RideMateContext";
import { formatPKR, getTodayISO } from "@/lib/matching";
import { RoleGate } from "@/components/RoleGate";
import { TwinCitiesMap } from "@/components/TwinCitiesMap";
import { RideCard } from "@/components/RideCard";
import type { RideListing } from "@/types/ridemate";

export default function PostRidePage() {
  const router = useRouter();
  const { currentUser, createRide } = useRideMate();

  const [originId, setOriginId] = useState("bahria-7");
  const [destinationId, setDestinationId] = useState("blue-area");
  const [pickupSpot, setPickupSpot] = useState("");
  const [dropoffSpot, setDropoffSpot] = useState("");
  const [date, setDate] = useState(getTodayISO());
  const [departureTime, setDepartureTime] = useState("08:30");
  const [totalSeats, setTotalSeats] = useState(3);
  const [farePerSeat, setFarePerSeat] = useState(320);
  const [acAvailable, setAcAvailable] = useState(true);
  const [womenFriendly, setWomenFriendly] = useState(false);
  const [luggageAllowed, setLuggageAllowed] = useState(true);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const metrics = useMemo(
    () => calculateRouteMetrics(originId, destinationId),
    [originId, destinationId]
  );

  const originLoc = getLocationById(originId);
  const destLoc = getLocationById(destinationId);

  const previewRide: RideListing = {
    id: "preview",
    driverId: currentUser?.id || "u-ali",
    originId,
    originName: originLoc?.name || "Origin",
    destinationId,
    destinationName: destLoc?.name || "Destination",
    pickupSpot: pickupSpot || originLoc?.landmark || "Main landmark",
    dropoffSpot: dropoffSpot || destLoc?.landmark || "Drop-off point",
    corridor: metrics.corridor,
    stops: metrics.stops,
    distanceKm: metrics.distanceKm,
    durationMin: metrics.durationMin,
    date,
    departureTime,
    totalSeats,
    availableSeats: totalSeats,
    farePerSeat: Number(farePerSeat) || metrics.recommendedFare,
    soloEstimate: metrics.soloEstimate,
    status: "active",
    acAvailable,
    womenFriendly,
    luggageAllowed,
    notes: notes || "Punctual departure.",
    vehiclePhoto: currentUser?.vehicle?.photo || "/images/car-corolla.png",
    createdAt: new Date().toISOString(),
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!originId || !destinationId || originId === destinationId) {
      setError("Please select two different Islamabad / Rawalpindi locations.");
      return;
    }
    if (!date || !departureTime) {
      setError("Please specify a departure date and time.");
      return;
    }
    if (farePerSeat < 50 || farePerSeat > 1500) {
      setError("Please enter a realistic fare share between PKR 50 and PKR 1,500.");
      return;
    }

    const res = createRide({
      originId,
      destinationId,
      pickupSpot,
      dropoffSpot,
      date,
      departureTime,
      totalSeats,
      farePerSeat: Number(farePerSeat),
      acAvailable,
      womenFriendly,
      luggageAllowed,
      notes,
    });

    if (!res.ok || !res.ride) {
      setError(res.error || "Unable to post ride.");
      return;
    }
    router.push("/driver/dashboard");
  };

  return (
    <RoleGate
      allowedRoles={["driver"]}
      title="Post a Ride (Driver Portal)"
      description="Only Driver demo accounts can publish carpool ride listings. Switch to Ali Hassan (ali@ridemate.pk) to try posting a ride across Islamabad & Rawalpindi."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
            Driver Listing Form
          </p>
          <h1 className="font-display font-extrabold text-3xl text-navy">
            Post a Carpool Ride
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Share your route across Islamabad &amp; Rawalpindi and split daily fuel costs
            with students and office commuters.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-card p-6 sm:p-7 space-y-5"
          >
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" /> Origin Area *
                </label>
                <select
                  value={originId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setOriginId(id);
                    const m = calculateRouteMetrics(id, destinationId);
                    setFarePerSeat(m.recommendedFare);
                  }}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  {TWIN_CITY_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.city === "Islamabad" ? "ISB" : "RWP"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-navy" /> Destination Area *
                </label>
                <select
                  value={destinationId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setDestinationId(id);
                    const m = calculateRouteMetrics(originId, id);
                    setFarePerSeat(m.recommendedFare);
                  }}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  {TWIN_CITY_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.city === "Islamabad" ? "ISB" : "RWP"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Specific Pickup Landmark
                </label>
                <input
                  type="text"
                  value={pickupSpot}
                  onChange={(e) => setPickupSpot(e.target.value)}
                  placeholder={originLoc?.landmark || "e.g. Main Roundabout"}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Specific Drop-off Landmark
                </label>
                <input
                  type="text"
                  value={dropoffSpot}
                  onChange={(e) => setDropoffSpot(e.target.value)}
                  placeholder={destLoc?.landmark || "e.g. Gate 1"}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Departure Date *
                </label>
                <input
                  type="date"
                  min={getTodayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> Departure Time *
                </label>
                <input
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" /> Available Seats *
                </label>
                <select
                  value={totalSeats}
                  onChange={(e) => setTotalSeats(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {n} seat{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-blue-600" /> Fare Share (PKR/seat) *
                </label>
                <input
                  type="number"
                  min={50}
                  max={1500}
                  step={10}
                  value={farePerSeat}
                  onChange={(e) => setFarePerSeat(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 tabular-nums"
                />
                <p className="text-[11px] text-blue-600 mt-1 flex items-center gap-1">
                  <Info className="w-3 h-3" />
                  Suggested fuel split: {formatPKR(metrics.recommendedFare)} (solo ~
                  {formatPKR(metrics.soloEstimate)})
                </p>
              </div>
            </div>

            {/* Preferences */}
            <div>
              <p className="text-xs font-bold text-slate-700 mb-2">Ride Preferences</p>
              <div className="flex flex-wrap gap-2.5">
                {[
                  {
                    label: "AC Available",
                    icon: Snowflake,
                    checked: acAvailable,
                    toggle: () => setAcAvailable((v) => !v),
                  },
                  {
                    label: "Women-Friendly",
                    icon: Shield,
                    checked: womenFriendly,
                    toggle: () => setWomenFriendly((v) => !v),
                  },
                  {
                    label: "Small Bag / Laptop OK",
                    icon: Luggage,
                    checked: luggageAllowed,
                    toggle: () => setLuggageAllowed((v) => !v),
                  },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={opt.toggle}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      opt.checked
                        ? "bg-blue-50 text-blue-700 border-blue-300"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <opt.icon className="w-3.5 h-3.5" />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Route Notes / Flexibility
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mention intermediate stops (e.g. Faizabad, Koral), luggage limits, or punctuality rules..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Publish Ride Listing (Demo)
            </button>
          </form>

          {/* Right Live Preview */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Live Route Map Preview
              </p>
              <TwinCitiesMap
                originId={originId}
                destinationId={destinationId}
                corridor={metrics.corridor}
                distanceKm={metrics.distanceKm}
                durationMin={metrics.durationMin}
                stops={metrics.stops}
                heightClass="h-[260px]"
              />
            </div>

            <div className="space-y-2 pointer-events-none">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Live Listing Card Preview
              </p>
              <RideCard ride={previewRide} driver={currentUser || undefined} />
            </div>
          </div>
        </div>
      </div>
    </RoleGate>
  );
}
