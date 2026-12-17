"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Car, Lock, Shield, UserCheck } from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import type { UserRole } from "@/types/ridemate";

interface RoleGateProps {
  allowedRoles: UserRole[];
  title: string;
  description: string;
  children: React.ReactNode;
}

export function RoleGate({
  allowedRoles,
  title,
  description,
  children,
}: RoleGateProps) {
  const router = useRouter();
  const { hydrated, currentUser, quickDemoLogin } = useRideMate();

  if (!hydrated) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-14">
        <div className="h-44 rounded-3xl skeleton-shimmer" />
      </div>
    );
  }

  if (currentUser && allowedRoles.includes(currentUser.role)) {
    return <>{children}</>;
  }

  const primaryRole = allowedRoles[0];
  const Icon =
    primaryRole === "admin"
      ? Shield
      : primaryRole === "driver"
      ? Car
      : UserCheck;

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
      <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-8 text-center space-y-5">
        <span className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </span>
        <div className="space-y-2">
          <h1 className="font-display font-extrabold text-2xl text-navy">{title}</h1>
          <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
          {currentUser && (
            <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full inline-block mt-2">
              Currently signed in as {currentUser.name} ({currentUser.role.toUpperCase()})
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              const u = quickDemoLogin(primaryRole);
              if (u) {
                router.refresh();
              }
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
          >
            <Icon className="w-4 h-4" />
            Switch to Demo {primaryRole.charAt(0).toUpperCase() + primaryRole.slice(1)}
          </button>
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700"
          >
            Go to Login
          </Link>
        </div>

        <p className="text-[11px] text-slate-400 pt-1">
          Demo role restriction only — not production security.
        </p>
      </div>
    </div>
  );
}
