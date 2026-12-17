"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Search,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import {
  POPULAR_CORRIDORS,
  TWIN_CITY_LOCATIONS,
  calculateRouteMetrics,
} from "@/data/locations";
import { formatPKR, getTodayISO } from "@/lib/matching";
import { TwinCitiesMap } from "@/components/TwinCitiesMap";

export default function FindARidePage() {
  const router = useRouter();
  const [originId, setOriginId] = useState("bahria-7");
  const [destinationId, setDestinationId] = useState("blue-area");
  const [date, setDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("08:00");
  const [seats, setSeats] = useState(1);

  const metrics = useMemo(
    () => calculateRouteMetrics(originId || "bahria-7", destinationId || "blue-area"),
    [originId, destinationId]
  );

  const handleSwap = () => {
    setOriginId(destinationId);
    setDestinationId(originId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (originId) params.set("origin", originId);
    if (destinationId) params.set("destination", destinationId);
    if (date) params.set("date", date);
    if (preferredTime) params.set("time", preferredTime);
    if (seats > 1) params.set("seats", String(seats));
    router.push(`/rides?${params.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
          Islamabad &amp; Rawalpindi Matcher
        </p>
        <h1 className="font-display font-extrabold text-3xl text-navy">
          Find a Compatible Ride
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
          Enter your pickup sector, destination, date, and preferred time. Our matcher
          scores rides by corridor proximity, departure window, and open seats.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Search Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-navy">
              Trip Details
            </h2>
            <button
              type="button"
              onClick={handleSwap}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" /> Swap Route
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" /> Origin / Pickup Hub
              </label>
              <select
                value={originId}
                onChange={(e) => setOriginId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              >
                <option value="">Any pickup area (All Islamabad &amp; RWP)</option>
                {TWIN_CITY_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} — {loc.city}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-navy" /> Destination / Drop-off
              </label>
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              >
                <option value="">Any destination</option>
                {TWIN_CITY_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} — {loc.city}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Date (Optional)
                </label>
                <input
                  type="date"
                  min={getTodayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> Preferred Time
                </label>
                <input
                  type="time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-400" /> Seats Needed
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSeats(n)}
                    className={`h-10 rounded-xl text-sm font-semibold border transition-all cursor-pointer tabular-nums ${
                      seats === n
                        ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Search Matching Rides
          </button>

          <Link
            href="/rides"
            className="block text-center text-xs font-semibold text-blue-600 hover:underline pt-1"
          >
            Or browse all active demo listings without filters →
          </Link>
        </form>

        {/* Live Route & Cost Estimate Preview */}
        <div className="lg:col-span-7 space-y-5">
          <TwinCitiesMap
            originId={originId || "bahria-7"}
            destinationId={destinationId || "blue-area"}
            corridor={metrics.corridor}
            distanceKm={metrics.distanceKm}
            durationMin={metrics.durationMin}
            stops={metrics.stops}
            heightClass="h-[360px]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Est. Road Distance
              </p>
              <p className="font-display font-extrabold text-2xl text-navy mt-1 tabular-nums">
                {metrics.distanceKm} km
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{metrics.corridor}</p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Est. Travel Time
              </p>
              <p className="font-display font-extrabold text-2xl text-navy mt-1 tabular-nums">
                ~{metrics.durationMin} min
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Normal Twin Cities traffic
              </p>
            </div>
            <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1">
                <Wallet className="w-3.5 h-3.5" /> Typical Fare Share
              </p>
              <p className="font-display font-extrabold text-2xl text-blue-700 mt-1 tabular-nums">
                {formatPKR(metrics.recommendedFare)}
              </p>
              <p className="text-xs text-blue-900/70 mt-0.5 tabular-nums">
                vs ~{formatPKR(metrics.soloEstimate)} solo ride
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Corridor Shortcuts */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <h2 className="font-display font-bold text-lg text-navy">
            One-Tap Popular Corridors
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {POPULAR_CORRIDORS.map((c) => (
            <Link
              key={c.label}
              href={`/rides?origin=${c.fromId}&destination=${c.toId}`}
              className="rounded-2xl bg-white border border-slate-200 hover:border-blue-400 p-4 flex items-center justify-between gap-3 transition-all shadow-card"
            >
              <div>
                <p className="font-semibold text-sm text-navy">{c.label}</p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {c.tag} · ~{formatPKR(c.avgFare)}/seat
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
