"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flag, MapPin, RotateCcw, ShieldCheck } from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { BrandLogo } from "./Navbar";

export function Footer() {
  const router = useRouter();
  const { openReportModal, openConfirm, resetDemoData, quickDemoLogin } = useRideMate();

  return (
    <footer className="bg-navy text-slate-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo dark />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Connecting students and office commuters across Islamabad & Rawalpindi for
              affordable, comfortable, and cost-sharing daily carpools.
            </p>
            <div className="flex items-center gap-2 text-xs text-blue-300 bg-blue-950/60 border border-blue-800/60 px-3 py-2 rounded-xl w-fit">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              Serving Twin Cities, Pakistan
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-white text-sm mb-4">
              Explore Commutes
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/find-a-ride" className="hover:text-white transition-colors">
                  Find a Ride
                </Link>
              </li>
              <li>
                <Link href="/rides" className="hover:text-white transition-colors">
                  Browse All Active Rides
                </Link>
              </li>
              <li>
                <Link href="/post-ride" className="hover:text-white transition-colors">
                  Post a Ride (Drivers)
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-white transition-colors">
                  Manage Bookings
                </Link>
              </li>
              <li>
                <Link href="/notifications" className="hover:text-white transition-colors">
                  Notifications Center
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-white text-sm mb-4">
              Demo Role Portals
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    quickDemoLogin("passenger");
                    router.push("/passenger/dashboard");
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Passenger Demo (sara@ridemate.pk)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    quickDemoLogin("driver");
                    router.push("/driver/dashboard");
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Driver Demo (ali@ridemate.pk)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    quickDemoLogin("admin");
                    router.push("/admin");
                  }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Admin Demo (admin@ridemate.pk)
                </button>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Login / View Credentials
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Create Demo Account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-white text-sm mb-4">
              Safety & Demo Controls
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    openReportModal({ contextLabel: "General Platform Feedback" })
                  }
                  className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                >
                  <Flag className="w-4 h-4 text-amber-400" />
                  Submit Complaint / Feedback
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    openConfirm({
                      title: "Reset Demo Data?",
                      message:
                        "Restore original Islamabad & Rawalpindi users, rides, bookings, and complaints in browser localStorage.",
                      confirmLabel: "Reset Demo Data",
                      destructive: true,
                      onConfirm: () => {
                        resetDemoData();
                        router.push("/");
                      },
                    })
                  }
                  className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-blue-400" />
                  Reset Demo Data
                </button>
              </li>
            </ul>
            <div className="mt-5 p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-slate-300 leading-relaxed">
              <div className="flex items-center gap-1.5 text-white font-semibold mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Local Frontend Demo Notice
              </div>
              All profiles, vehicles, fares, and bookings are fictional sample data stored
              exclusively in your browser&apos;s localStorage. No database or live backend
              is connected.
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} RIDE MATE — University Software Engineering Demo Project.</p>
          <p>Islamabad & Rawalpindi, Pakistan · Prototype v1.0</p>
        </div>
      </div>
    </footer>
  );
}
