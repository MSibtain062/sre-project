"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { TWIN_CITY_LOCATIONS, getLocationById } from "@/data/locations";
import { useRideMate } from "@/context/RideMateContext";
import { formatPKR, matchAndFilterRides } from "@/lib/matching";
import type { SearchFilters } from "@/types/ridemate";
import { RideCard } from "@/components/RideCard";

function SearchResultsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { state, hydrated, getUserById } = useRideMate();

  const [filters, setFilters] = useState<SearchFilters>({
    originId: searchParams.get("origin") || "",
    destinationId: searchParams.get("destination") || "",
    date: searchParams.get("date") || "",
    preferredTime: searchParams.get("time") || "",
    minSeats: Number(searchParams.get("seats") || 1),
    timeWindow: "all",
    maxFare: 600,
    verifiedOnly: false,
    acOnly: false,
    womenFriendlyOnly: false,
    sortBy: "match",
  });

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [searching, setSearching] = useState(false);

  // Keep filters synced when navigating via query links while already on /rides
  const queryKey = searchParams.toString();
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      originId: searchParams.get("origin") || "",
      destinationId: searchParams.get("destination") || "",
      date: searchParams.get("date") || "",
      preferredTime: searchParams.get("time") || "",
      minSeats: searchParams.get("seats") ? Number(searchParams.get("seats")) : prev.minSeats,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  // Brief shimmer transition on explicit query updates
  useEffect(() => {
    setSearching(true);
    const t = window.setTimeout(() => setSearching(false), 220);
    return () => window.clearTimeout(t);
  }, [
    filters.originId,
    filters.destinationId,
    filters.date,
    filters.preferredTime,
    filters.sortBy,
  ]);

  // Sync URL cleanly when query form submits
  const updateUrl = (next: SearchFilters) => {
    const p = new URLSearchParams();
    if (next.originId) p.set("origin", next.originId);
    if (next.destinationId) p.set("destination", next.destinationId);
    if (next.date) p.set("date", next.date);
    if (next.preferredTime) p.set("time", next.preferredTime);
    if (next.minSeats > 1) p.set("seats", String(next.minSeats));
    const qs = p.toString();
    router.replace(qs ? `/rides?${qs}` : "/rides", { scroll: false });
  };

  const results = useMemo(
    () => matchAndFilterRides(state.rides, state.users, filters),
    [state.rides, state.users, filters]
  );

  const clearAllFilters = () => {
    const clean: SearchFilters = {
      originId: "",
      destinationId: "",
      date: "",
      preferredTime: "",
      minSeats: 1,
      timeWindow: "all",
      maxFare: 600,
      verifiedOnly: false,
      acOnly: false,
      womenFriendlyOnly: false,
      sortBy: "match",
    };
    setFilters(clean);
    router.replace("/rides", { scroll: false });
  };

  const originName = filters.originId
    ? getLocationById(filters.originId)?.shortName
    : null;
  const destName = filters.destinationId
    ? getLocationById(filters.destinationId)?.shortName
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Compact Search Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              From
            </label>
            <select
              value={filters.originId}
              onChange={(e) => {
                const next = { ...filters, originId: e.target.value };
                setFilters(next);
                updateUrl(next);
              }}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              <option value="">Any pickup hub</option>
              {TWIN_CITY_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.shortName} ({loc.city === "Islamabad" ? "ISB" : "RWP"})
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              To
            </label>
            <select
              value={filters.destinationId}
              onChange={(e) => {
                const next = { ...filters, destinationId: e.target.value };
                setFilters(next);
                updateUrl(next);
              }}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            >
              <option value="">Any destination</option>
              {TWIN_CITY_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.shortName} ({loc.city === "Islamabad" ? "ISB" : "RWP"})
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Date
            </label>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => {
                const next = { ...filters, date: e.target.value };
                setFilters(next);
                updateUrl(next);
              }}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-navy focus:bg-white"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Preferred Time
            </label>
            <input
              type="time"
              value={filters.preferredTime}
              onChange={(e) => {
                const next = { ...filters, preferredTime: e.target.value };
                setFilters(next);
                updateUrl(next);
              }}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-navy focus:bg-white tabular-nums"
            />
          </div>
          <div className="lg:col-span-2 flex gap-2">
            <button
              type="button"
              onClick={clearAllFilters}
              className="w-full h-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Show All
            </button>
            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              className="lg:hidden h-10 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center gap-1 shrink-0"
            >
              <Filter className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 rounded-2xl bg-white border border-slate-200 shadow-card p-5 space-y-5 ${
            showMobileFilters ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="inline-flex items-center gap-2 font-display font-bold text-sm text-navy">
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              Filters
            </span>
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          {/* Minimum Seats */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Minimum Seats Available
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, minSeats: n }))}
                  className={`py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    filters.minSeats === n
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {n === 0 ? "Any" : `${n}+`}
                </button>
              ))}
            </div>
          </div>

          {/* Max Fare */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-slate-700">Max Fare per Seat</span>
              <span className="font-bold text-blue-600 tabular-nums">
                {formatPKR(filters.maxFare)}
              </span>
            </div>
            <input
              type="range"
              min={150}
              max={600}
              step={10}
              value={filters.maxFare}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, maxFare: Number(e.target.value) }))
              }
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
              <span>PKR 150</span>
              <span>PKR 600</span>
            </div>
          </div>

          {/* Time of Day */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Departure Window
            </label>
            <div className="space-y-1.5">
              {[
                { id: "all", label: "Any time of day" },
                { id: "morning", label: "Morning (5 AM – 11 AM)" },
                { id: "midday", label: "Midday (11 AM – 2 PM)" },
                { id: "afternoon", label: "Afternoon (2 PM – 5 PM)" },
                { id: "evening", label: "Evening (After 5 PM)" },
              ].map((w) => (
                <label
                  key={w.id}
                  className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer py-1"
                >
                  <input
                    type="radio"
                    name="timeWindow"
                    checked={filters.timeWindow === w.id}
                    onChange={() =>
                      setFilters((prev) => ({
                        ...prev,
                        timeWindow: w.id as SearchFilters["timeWindow"],
                      }))
                    }
                    className="accent-blue-600"
                  />
                  {w.label}
                </label>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            {[
              { key: "verifiedOnly" as const, label: "Verified drivers only" },
              { key: "acOnly" as const, label: "Air-conditioned vehicle" },
              { key: "womenFriendlyOnly" as const, label: "Women-friendly option" },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={filters[item.key]}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      [item.key]: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-blue-600 rounded"
                />
              </label>
            ))}
          </div>
        </aside>

        {/* Results Column */}
        <section className="lg:col-span-9 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display font-extrabold text-xl sm:text-2xl text-navy">
                {originName && destName
                  ? `${originName} → ${destName}`
                  : originName
                  ? `Rides from ${originName}`
                  : destName
                  ? `Rides to ${destName}`
                  : "Available Twin Cities Rides"}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 tabular-nums">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                {hydrated ? `${results.length} matching ride(s) found` : "Loading rides..."}
                {filters.preferredTime && ` · Ranked near ${filters.preferredTime}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">
                Sort by:
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    sortBy: e.target.value as SearchFilters["sortBy"],
                  }))
                }
                className="h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="match">Best Route Match</option>
                <option value="fare_asc">Lowest Fare Share</option>
                <option value="time_asc">Earliest Departure</option>
                <option value="seats_desc">Most Seats Available</option>
                <option value="rating_desc">Highest Rated Driver</option>
              </select>
            </div>
          </div>

          {!hydrated || searching ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-52 rounded-2xl bg-white border border-slate-200 p-5 space-y-4"
                >
                  <div className="h-5 w-44 rounded-full skeleton-shimmer" />
                  <div className="h-12 w-3/4 rounded-xl skeleton-shimmer" />
                  <div className="h-8 w-full rounded-xl skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-12 text-center space-y-4">
              <span className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Search className="w-7 h-7" />
              </span>
              <h2 className="font-display font-bold text-xl text-navy">
                No matching rides found
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                No active demo listings matched those exact filters. Try clearing your
                date, broadening the route, or viewing all active Twin Cities rides.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Broaden &amp; Show All Rides
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((item) => (
                <RideCard
                  key={item.ride.id}
                  ride={item.ride}
                  driver={getUserById(item.ride.driverId)}
                  matchScore={
                    filters.originId || filters.destinationId || filters.preferredTime
                      ? item.score
                      : undefined
                  }
                  matchReasons={item.reasons}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function RidesSearchResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-slate-500">
          Loading search matcher...
        </div>
      }
    >
      <SearchResultsInner />
    </Suspense>
  );
}
