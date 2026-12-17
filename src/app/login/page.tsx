"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Car,
  Lock,
  Mail,
  Shield,
  UserCheck,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { DemoAlertNote } from "@/components/Badges";

export default function LoginPage() {
  const router = useRouter();
  const { login, quickDemoLogin } = useRideMate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const redirectForRole = (role: string) => {
    if (role === "admin") return "/admin";
    if (role === "driver") return "/driver/dashboard";
    return "/passenger/dashboard";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      const res = login(email, password);
      setLoading(false);
      if (!res.ok || !res.user) {
        setError(res.error || "Invalid credentials.");
        return;
      }
      router.push(redirectForRole(res.user.role));
    }, 280);
  };

  const demoAccounts = [
    {
      role: "passenger" as const,
      title: "Passenger Account",
      name: "Sara Khan",
      subtitle: "NUST H-12 Student",
      email: "sara@ridemate.pk",
      password: "demo123",
      avatar: "/images/passenger-sara.png",
      icon: UserCheck,
    },
    {
      role: "driver" as const,
      title: "Driver Account",
      name: "Ali Hassan",
      subtitle: "Toyota Corolla GLi · Bahria Ph 7",
      email: "ali@ridemate.pk",
      password: "demo123",
      avatar: "/images/driver-ali.png",
      icon: Car,
    },
    {
      role: "admin" as const,
      title: "Administrator Account",
      name: "Omar Farooq",
      subtitle: "Twin Cities Demo Ops",
      email: "admin@ridemate.pk",
      password: "admin123",
      avatar: "/images/admin-omar.png",
      icon: Shield,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Login Card */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200 shadow-card p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Demo Authentication
            </p>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-navy">
              Sign in to RIDE MATE
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">
              Access your Islamabad &amp; Rawalpindi carpool dashboard using a sample
              or newly registered demo account.
            </p>
          </div>

          <DemoAlertNote text="Frontend-only demo authentication. Credentials are validated locally in browser memory — never use real passwords." />

          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sara@ridemate.pk"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? "Signing in..." : "Log In"}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600">
            New to RIDE MATE?{" "}
            <Link
              href="/register"
              className="font-semibold text-blue-600 hover:underline"
            >
              Create a demo account
            </Link>
          </p>
        </div>

        {/* One-Click Demo Credentials Panel */}
        <div className="lg:col-span-6 space-y-4">
          <div className="px-1">
            <h2 className="font-display font-bold text-lg text-navy">
              Quick Demo Credentials
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click &ldquo;Fill Form&rdquo; to inspect credentials or &ldquo;Instant Login&rdquo;
              to enter that dashboard immediately.
            </p>
          </div>

          <div className="space-y-3">
            {demoAccounts.map((acc) => (
              <div
                key={acc.role}
                className="rounded-2xl bg-white border border-slate-200 shadow-card p-4 sm:p-5 flex flex-col gap-3"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={acc.avatar}
                    alt={acc.name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm text-navy">
                        {acc.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 truncate">
                      {acc.name} · {acc.subtitle}
                    </p>
                    <p className="text-[11px] font-mono text-blue-700 mt-1 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded w-fit">
                      {acc.email} / {acc.password}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.password);
                      setError("");
                    }}
                    className="py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Fill Form
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const user = quickDemoLogin(acc.role);
                      if (user) router.push(redirectForRole(user.role));
                    }}
                    className="py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Instant Login
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-slate-100/90 border border-slate-200 p-4 text-xs text-slate-600 space-y-1">
            <p className="font-bold text-navy">Other preloaded driver accounts:</p>
            <p className="font-mono text-[11px]">
              ayesha@ridemate.pk · hamza@ridemate.pk · zainab@ridemate.pk (Password: demo123)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
