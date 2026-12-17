"use client";

import React, { useState } from "react";
import { Navigation, Clock, Route } from "lucide-react";
import { TWIN_CITY_LOCATIONS, getLocationById } from "@/data/locations";

interface TwinCitiesMapProps {
  originId: string;
  destinationId: string;
  corridor?: string;
  distanceKm?: number;
  durationMin?: number;
  stops?: string[];
  heightClass?: string;
}

export function TwinCitiesMap({
  originId,
  destinationId,
  corridor = "Islamabad Expressway",
  distanceKm,
  durationMin,
  stops = [],
  heightClass = "h-[360px]",
}: TwinCitiesMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const origin = getLocationById(originId);
  const dest = getLocationById(destinationId);

  // Curved quadratic path between origin and destination
  let routePath = "";
  let midX = 400;
  let midY = 250;
  if (origin && dest) {
    const dx = dest.x - origin.x;
    const dy = dest.y - origin.y;
    const cx = (origin.x + dest.x) / 2 - dy * 0.14;
    const cy = (origin.y + dest.y) / 2 + dx * 0.1;
    routePath = `M ${origin.x} ${origin.y} Q ${cx} ${cy} ${dest.x} ${dest.y}`;
    midX = 0.25 * origin.x + 0.5 * cx + 0.25 * dest.x;
    midY = 0.25 * origin.y + 0.5 * cy + 0.25 * dest.y;
  }

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 bg-[#EFF5FB] select-none`}
    >
      {/* Top Info Pill */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-xs shadow-sm border border-slate-200 text-xs font-semibold text-navy">
          <Route className="w-3.5 h-3.5 text-blue-600" />
          {corridor}
        </span>
        {distanceKm !== undefined && durationMin !== undefined && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-navy/90 text-white text-xs font-semibold shadow-sm tabular-nums">
            <Clock className="w-3.5 h-3.5 text-blue-300" />
            {distanceKm} km · ~{durationMin} min
          </span>
        )}
      </div>

      {/* Bottom Legend */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-full bg-white/92 backdrop-blur-xs border border-slate-200/80 text-[11px] font-medium text-slate-600 shadow-xs">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 ring-2 ring-blue-100" />
            Pickup
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-navy ring-2 ring-slate-200" />
            Drop-off
          </span>
          <span className="hidden sm:inline-flex items-center gap-1">
            <span className="w-3 h-0.5 bg-blue-600 rounded-full" />
            Demo Corridor
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-white/90 border border-slate-200/80 text-[10px] font-semibold text-slate-500">
          Schematic Twin Cities Map (Demo)
        </span>
      </div>

      {/* Interactive SVG Map */}
      <svg
        viewBox="0 0 800 500"
        className="w-full h-full object-cover"
        aria-label="Islamabad and Rawalpindi Route Corridor Map"
      >
        <defs>
          <pattern
            id="grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="#DCE7F3"
              strokeWidth="0.9"
            />
          </pattern>
          <linearGradient id="margalla" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CBE4D8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#E6F4EC" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Base Grid */}
        <rect width="800" height="500" fill="#EEF4FB" />
        <rect width="800" height="500" fill="url(#grid)" />

        {/* Margalla Hills Ridge */}
        <path
          d="M 0 0 L 800 0 L 800 105 Q 680 65 560 72 Q 420 92 310 74 Q 170 60 0 112 Z"
          fill="url(#margalla)"
        />
        <text
          x="130"
          y="42"
          fill="#4E7C68"
          fontSize="12"
          fontWeight="700"
          letterSpacing="2"
          opacity="0.7"
        >
          MARGALLA HILLS
        </text>

        {/* Rawal Lake stylized patch */}
        <path
          d="M 522 162 Q 558 148 575 175 Q 582 204 548 210 Q 518 202 522 162 Z"
          fill="#BFDBFE"
          opacity="0.75"
        />
        <text
          x="530"
          y="188"
          fill="#2563EB"
          fontSize="9"
          fontWeight="600"
          opacity="0.7"
        >
          Rawal Lake
        </text>

        {/* Islamabad / Rawalpindi Boundary */}
        <line
          x1="40"
          y1="268"
          x2="760"
          y2="256"
          stroke="#CBD5E1"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <text
          x="52"
          y="258"
          fill="#64748B"
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.2"
        >
          ISLAMABAD (ICT)
        </text>
        <text
          x="52"
          y="282"
          fill="#64748B"
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.2"
        >
          RAWALPINDI
        </text>

        {/* Major Arterial Highways */}
        {/* Srinagar Highway */}
        <path
          d="M 90 220 Q 280 202 455 186 T 730 165"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 90 220 Q 280 202 455 186 T 730 165"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Islamabad Expressway */}
        <path
          d="M 435 162 L 472 262 L 548 345 L 650 438"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 435 162 L 472 262 L 548 345 L 650 438"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Murree Road */}
        <path
          d="M 472 262 L 430 315 L 342 374 L 245 435"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 472 262 L 430 315 L 342 374 L 245 435"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Active Route Glow & Line */}
        {origin && dest && (
          <>
            <path
              d={routePath}
              fill="none"
              stroke="#2563EB"
              strokeWidth="12"
              strokeOpacity="0.15"
              strokeLinecap="round"
            />
            <path
              d={routePath}
              fill="none"
              stroke="#2563EB"
              strokeWidth="4"
              strokeDasharray="10 6"
              strokeLinecap="round"
            />
            {stops.length > 0 && (
              <g transform={`translate(${midX}, ${midY})`}>
                <rect
                  x="-54"
                  y="-12"
                  width="108"
                  height="22"
                  rx="11"
                  fill="#FFFFFF"
                  stroke="#BFDBFE"
                  strokeWidth="1.2"
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fill="#1D4ED8"
                  fontSize="10"
                  fontWeight="700"
                >
                  Via {stops[0]}
                </text>
              </g>
            )}
          </>
        )}

        {/* All Location Hub Nodes */}
        {TWIN_CITY_LOCATIONS.map((loc) => {
          const isOrigin = loc.id === originId;
          const isDest = loc.id === destinationId;
          const isHovered = hoveredId === loc.id;
          const isActive = isOrigin || isDest;

          return (
            <g
              key={loc.id}
              transform={`translate(${loc.x}, ${loc.y})`}
              onMouseEnter={() => setHoveredId(loc.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="cursor-pointer"
            >
              {isActive && (
                <circle
                  r={isOrigin ? 18 : 16}
                  fill={isOrigin ? "#2563EB" : "#0F172A"}
                  opacity="0.18"
                />
              )}
              <circle
                r={isActive ? 8 : isHovered ? 6 : 4}
                fill={
                  isOrigin ? "#2563EB" : isDest ? "#0F172A" : "#94A3B8"
                }
                stroke="#FFFFFF"
                strokeWidth={isActive ? 2.8 : 1.6}
              />
              {(isActive || isHovered || loc.popular) && (
                <g transform={`translate(0, ${isActive ? -17 : -12})`}>
                  {isActive && (
                    <rect
                      x={-loc.shortName.length * 3.6 - 10}
                      y="-14"
                      width={loc.shortName.length * 7.2 + 20}
                      height="20"
                      rx="6"
                      fill={isOrigin ? "#2563EB" : "#0F172A"}
                    />
                  )}
                  <text
                    textAnchor="middle"
                    y={isActive ? 0 : 0}
                    fontSize={isActive ? 10.5 : 9}
                    fontWeight={isActive ? 700 : 600}
                    fill={isActive ? "#FFFFFF" : "#334155"}
                  >
                    {loc.shortName}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Subtle Compass */}
      <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 border border-slate-200 flex items-center justify-center shadow-xs text-slate-600">
        <Navigation className="w-4 h-4 text-blue-600" />
      </div>
    </div>
  );
}
