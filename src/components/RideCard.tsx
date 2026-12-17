"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Luggage,
  Navigation,
  Shield,
  Snowflake,
  Sparkles,
  Star,
} from "lucide-react";
import { formatPKR, formatShortDate, formatTime12h } from "@/lib/matching";
import type { DemoUser, RideListing } from "@/types/ridemate";
import { SeatDots, StatusBadge, VerifiedBadge } from "./Badges";

interface RideCardProps {
  ride: RideListing;
  driver?: DemoUser;
  matchScore?: number;
  matchReasons?: string[];
  compact?: boolean;
}

export function RideCard({
  ride,
  driver,
  matchScore,
  matchReasons,
  compact = false,
}: RideCardProps) {
  const savings = Math.max(0, ride.soloEstimate - ride.farePerSeat);
  const savingsPct = Math.round((savings / Math.max(1, ride.soloEstimate)) * 100);

  return (
    <div className="group rounded-2xl bg-white border border-slate-200/90 shadow-card hover:shadow-elevated hover:border-blue-300/80 transition-all duration-200 overflow-hidden flex flex-col">
      {/* Top Meta Bar */}
      <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-2 border-b border-slate-100">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-navy bg-slate-100 px-2.5 py-1 rounded-full tabular-nums">
            {formatShortDate(ride.date)} · {formatTime12h(ride.departureTime)}
          </span>
          {matchScore !== undefined && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 tabular-nums">
              <Sparkles className="w-3 h-3" />
              {matchScore}% match
            </span>
          )}
          {ride.status !== "active" && <StatusBadge status={ride.status} />}
        </div>

        <div className="text-right shrink-0">
          <p className="font-display font-extrabold text-xl text-blue-600 leading-none tabular-nums">
            {formatPKR(ride.farePerSeat)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            per seat · Save {savingsPct}%
          </p>
        </div>
      </div>

      {/* Route Timeline */}
      <div className="px-5 py-4 flex-1">
        <div className="flex items-start gap-3">
          <div className="flex flex-col items-center pt-1 shrink-0">
            <span className="w-3 h-3 rounded-full border-2 border-blue-600 bg-white" />
            <span className="w-0.5 h-8 bg-gradient-to-b from-blue-500 to-navy/70 my-0.5 rounded-full" />
            <span className="w-3 h-3 rounded-full bg-navy" />
          </div>
          <div className="flex-1 min-w-0 space-y-2.5">
            <div>
              <p className="text-sm font-bold text-navy truncate">{ride.originName}</p>
              <p className="text-xs text-slate-500 truncate">{ride.pickupSpot}</p>
            </div>
            <div>
              <p className="text-sm font-bold text-navy truncate">
                {ride.destinationName}
              </p>
              <p className="text-xs text-slate-500 truncate">{ride.dropoffSpot}</p>
            </div>
          </div>
        </div>

        {/* Route Meta Chips */}
        <div className="mt-4 flex items-center flex-wrap gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/80">
            <Navigation className="w-3 h-3 text-blue-600" />
            {ride.corridor}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 border border-slate-200/80 tabular-nums">
            <Clock className="w-3 h-3 text-slate-400" />
            {ride.distanceKm} km · ~{ride.durationMin} min
          </span>
          {ride.acAvailable && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 border border-sky-200/70">
              <Snowflake className="w-3 h-3" /> AC
            </span>
          )}
          {ride.womenFriendly && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/70">
              <Shield className="w-3 h-3" /> Women-Friendly
            </span>
          )}
          {ride.luggageAllowed && !compact && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 text-slate-600 border border-slate-200/70">
              <Luggage className="w-3 h-3" /> Bag OK
            </span>
          )}
        </div>

        {/* Match Reasons */}
        {matchReasons && matchReasons.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {matchReasons.map((r) => (
              <span
                key={r}
                className="text-[11px] font-medium text-emerald-700 bg-emerald-50/80 border border-emerald-200/70 px-2 py-0.5 rounded-full"
              >
                ✓ {r}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Driver & Action Strip */}
      <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {driver ? (
            <>
              <img
                src={driver.avatar}
                alt={driver.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-white shadow-xs shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-navy truncate">
                    {driver.name}
                  </span>
                  {driver.verified && <VerifiedBadge label="Verified" />}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                  <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600 tabular-nums">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {driver.rating.toFixed(1)}
                  </span>
                  <span className="truncate">
                    {driver.vehicle?.makeModel || "Sedan"}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <span className="text-xs text-slate-500">RIDE MATE Driver</span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block">
            <SeatDots available={ride.availableSeats} total={ride.totalSeats} />
          </div>
          <Link
            href={`/rides/${ride.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {ride.availableSeats > 0 && ride.status === "active"
              ? "View & Book"
              : "View Details"}
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
