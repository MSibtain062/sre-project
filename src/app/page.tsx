"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  GraduationCap,
  Leaf,
  MapPin,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { POPULAR_CORRIDORS, TWIN_CITY_LOCATIONS } from "@/data/locations";
import { useRideMate } from "@/context/RideMateContext";
import { getTodayISO, formatPKR } from "@/lib/matching";
import { RideCard } from "@/components/RideCard";
import { TwinCitiesMap } from "@/components/TwinCitiesMap";

export default function HomePage() {
  const router = useRouter();
  const { state, hydrated, getUserById, quickDemoLogin } = useRideMate();

  const [originId, setOriginId] = useState("bahria-7");
  const [destinationId, setDestinationId] = useState("blue-area");
  const [date, setDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("08:00");

  const activeRides = useMemo(
    () => state.rides.filter((r) => r.status === "active"),
    [state.rides]
  );

  const featuredRides = useMemo(() => activeRides.slice(0, 6), [activeRides]);

  const verifiedDriversCount = useMemo(
    () => state.users.filter((u) => u.role === "driver" && u.verified).length,
    [state.users]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (originId) params.set("origin", originId);
    if (destinationId) params.set("destination", destinationId);
    if (date) params.set("date", date);
    if (preferredTime) params.set("time", preferredTime);
    router.push(`/rides?${params.toString()}`);
  };

  return (
    <div className="space-y-20 pb-8">
      {/* HERO SECTION */}
      <section className="relative bg-navy">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/images/hero-islamabad.png"
            alt="Modern commuter sedan on a tree-lined avenue in Islamabad"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/80 to-blue-950/50" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-28 lg:pt-20 lg:pb-32">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/35 text-blue-200 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              Islamabad &amp; Rawalpindi Smart Carpool Matcher
            </span>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[54px] text-white tracking-tight leading-[1.08]">
              Share your daily ride across the{" "}
              <span className="text-blue-400">Twin Cities</span>.
            </h1>

            <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed max-w-xl">
              Connect with verified students and office commuters travelling along
              Srinagar Highway, Islamabad Expressway, and Murree Road. Save up to
              70% on daily fuel costs.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/find-a-ride"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg transition-all"
              >
                <Search className="w-4 h-4" />
                Find a Ride
              </Link>
              <Link
                href="/post-ride"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/12 hover:bg-white/20 text-white border border-white/25 font-semibold text-sm backdrop-blur-xs transition-all"
              >
                <Car className="w-4 h-4" />
                Offer a Ride
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-blue-200 hover:text-white font-semibold text-sm transition-colors"
              >
                Create Demo Account <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Search Card overlapping hero bottom */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mb-20">
          <form
            onSubmit={handleSearch}
            className="rounded-2xl bg-white border border-slate-200 shadow-elevated p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end"
          >
            <div className="lg:col-span-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-blue-600" /> Leaving From
              </label>
              <select
                value={originId}
                onChange={(e) => setOriginId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              >
                <option value="">Any pickup area</option>
                {TWIN_CITY_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.city === "Islamabad" ? "ISB" : "RWP"})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-navy" /> Going To
              </label>
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              >
                <option value="">Any destination</option>
                {TWIN_CITY_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.city === "Islamabad" ? "ISB" : "RWP"})
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Date
              </label>
              <input
                type="date"
                value={date}
                min={getTodayISO()}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Target Time
              </label>
              <input
                type="time"
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm font-medium text-navy focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 tabular-nums"
              />
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
                Match Rides
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Active Ride Listings",
              value: hydrated ? `${activeRides.length}+` : "10+",
              sub: "Live demo routes today & upcoming",
              icon: Car,
              tint: "bg-blue-50 text-blue-600",
            },
            {
              label: "Verified Drivers",
              value: hydrated ? `${verifiedDriversCount}` : "4",
              sub: "Sample campus & office profiles",
              icon: ShieldCheck,
              tint: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Avg. Commute Savings",
              value: "72%",
              sub: "Compared to solo ride-hailing",
              icon: Wallet,
              tint: "bg-indigo-50 text-indigo-600",
            },
            {
              label: "Twin Cities Hubs",
              value: `${TWIN_CITY_LOCATIONS.length}`,
              sub: "Sectors, campuses & metro stops",
              icon: MapPin,
              tint: "bg-sky-50 text-sky-600",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white border border-slate-200/90 shadow-card p-5 flex items-start gap-4"
            >
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${stat.tint}`}
              >
                <stat.icon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="font-display font-extrabold text-2xl text-navy tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs font-bold text-slate-700 mt-0.5">
                  {stat.label}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">{stat.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* POPULAR CORRIDORS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Top Daily Routes
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-navy">
              Popular Islamabad &amp; Rawalpindi Corridors
            </h2>
          </div>
          <Link
            href="/rides"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            Explore all rides <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {POPULAR_CORRIDORS.map((c) => (
            <Link
              key={c.label}
              href={`/rides?origin=${c.fromId}&destination=${c.toId}`}
              className="group rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-card hover:shadow-elevated p-5 transition-all flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 mb-2">
                  {c.tag}
                </span>
                <p className="font-display font-bold text-base text-navy group-hover:text-blue-600 transition-colors truncate">
                  {c.label}
                </p>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  Avg {formatPKR(c.avgFare)}/seat · {c.dailyRides} weekly demo trips
                </p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-600 flex items-center justify-center transition-colors shrink-0">
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED RIDES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Available Now (Demo Data)
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-navy">
              Featured Carpool Listings
            </h2>
          </div>
          <Link
            href="/find-a-ride"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-sm font-semibold text-navy hover:border-blue-400 transition-colors"
          >
            Filter &amp; Sort Rides <ArrowRight className="w-4 h-4 text-blue-600" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {featuredRides.map((ride) => (
            <RideCard
              key={ride.id}
              ride={ride}
              driver={getUserById(ride.driverId)}
              compact
            />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="bg-white border-y border-slate-200/80 py-16 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Simple 3-Step Matching
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-navy">
              How RIDE MATE Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Built for predictable weekday commutes across universities, tech parks,
              and corporate hubs in Islamabad and Rawalpindi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Search Compatible Routes",
                desc: "Enter your sector or university hub, date, and preferred time. Our matcher ranks drivers along the same highway corridor with open seats.",
                icon: Search,
              },
              {
                step: "02",
                title: "Request Seat & Get Confirmed",
                desc: "Review verified driver profiles, vehicle photos, pickup landmarks, and exact PKR fare shares. Request 1 or more seats in one click.",
                icon: CheckCircle2,
              },
              {
                step: "03",
                title: "Share Costs & Travel Smarter",
                desc: "Drivers approve requests, seats update automatically, and both sides receive instant in-app status notifications throughout the trip.",
                icon: Users,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl bg-canvas border border-slate-200/80 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                    <item.icon className="w-6 h-6" />
                  </span>
                  <span className="font-display font-extrabold text-3xl text-slate-200 tabular-nums">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-navy">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BENEFITS + INTERACTIVE ROUTE MAP PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
                Built for Twin Cities Commuters
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-navy">
                Smarter, Safer &amp; More Affordable Daily Travel
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {[
                {
                  title: "For University Students",
                  desc: "Daily matches to NUST H-12, FAST H-11, COMSATS Park Road, and QAU with campus gate drop-offs.",
                  icon: GraduationCap,
                },
                {
                  title: "Transparent Cost Splitting",
                  desc: "Fair fuel-share estimates compare directly against solo ride-hailing fares so commuters know exact savings.",
                  icon: Wallet,
                },
                {
                  title: "Verified Profile Indicators",
                  desc: "Sample verification badges, ratings, women-friendly filters, and complaint reporting backed by Admin oversight.",
                  icon: Shield,
                },
                {
                  title: "Less Traffic, Cleaner Margallas",
                  desc: "Fewer single-occupancy cars along Srinagar Highway and Islamabad Expressway mean calmer commutes.",
                  icon: Leaf,
                },
              ].map((b) => (
                <div
                  key={b.title}
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-card"
                >
                  <span className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <b.icon className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-sm text-navy">
                      {b.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {b.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <TwinCitiesMap
              originId="bahria-7"
              destinationId="blue-area"
              corridor="Islamabad Expressway Corridor"
              distanceKm={28}
              durationMin={42}
              stops={["Koral Chowk", "Faizabad", "Zero Point"]}
              heightClass="h-[420px]"
            />
          </div>
        </div>
      </section>

      {/* TRY ALL DEMO ROLES CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-navy via-slate-900 to-blue-950 p-8 sm:p-10 text-white shadow-elevated">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-300 bg-blue-500/20 px-3 py-1 rounded-full mb-3">
                Interactive University Project Demo
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
                Test Every Role in One Click
              </h2>
              <p className="text-sm text-slate-300 mt-2">
                All actions persist in browser localStorage. Switch freely between
                Passenger, Driver, and Administrator to experience the full end-to-end
                workflow.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-navy font-semibold text-sm hover:bg-blue-50 transition-colors w-fit shrink-0"
            >
              Open Login Page <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                role: "passenger" as const,
                title: "Passenger Demo",
                name: "Sara Khan (NUST Student)",
                email: "sara@ridemate.pk",
                pass: "demo123",
                dest: "/passenger/dashboard",
                icon: UserCheck,
                desc: "Search rides, request seats, track pending/accepted bookings & cancel.",
              },
              {
                role: "driver" as const,
                title: "Driver Demo",
                name: "Ali Hassan (Corolla GLi)",
                email: "ali@ridemate.pk",
                pass: "demo123",
                dest: "/driver/dashboard",
                icon: Car,
                desc: "Post new Twin Cities rides, accept/reject Sara's pending seat request!",
              },
              {
                role: "admin" as const,
                title: "Administrator Demo",
                name: "Omar Farooq (Operations)",
                email: "admin@ridemate.pk",
                pass: "admin123",
                dest: "/admin",
                icon: Shield,
                desc: "View analytics charts, verify/suspend users, review complaints & listings.",
              },
            ].map((card) => (
              <div
                key={card.role}
                className="rounded-2xl bg-white/8 border border-white/15 p-5 flex flex-col justify-between gap-4 hover:bg-white/12 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
                      <card.icon className="w-4 h-4 text-white" />
                    </span>
                    <div>
                      <p className="font-display font-bold text-sm">{card.title}</p>
                      <p className="text-[11px] text-blue-300">{card.name}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{card.desc}</p>
                  <div className="mt-3 px-3 py-2 rounded-lg bg-slate-950/60 border border-white/10 text-[11px] font-mono text-slate-300">
                    {card.email} / {card.pass}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    quickDemoLogin(card.role);
                    router.push(card.dest);
                  }}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Launch {card.title}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
