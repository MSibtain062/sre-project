"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Car,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  RotateCcw,
  Search,
  Shield,
  Ticket,
  User,
  X,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { RoleBadge } from "./Badges";

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 group shrink-0">
      <span className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm group-hover:bg-blue-700 transition-colors">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 17C7.5 17 8.5 7 12.5 7C16.5 7 17.5 14.5 20 14.5"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="5.5" cy="17" r="2.2" fill="#93C5FD" />
          <circle cx="19" cy="14.5" r="2.4" fill="white" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight text-lg ${
            dark ? "text-white" : "text-navy"
          }`}
        >
          RIDE <span className={dark ? "text-blue-400" : "text-blue-600"}>MATE</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-wide uppercase mt-0.5 ${
            dark ? "text-slate-400" : "text-slate-500"
          }`}
        >
          ISB · RWP Carpool
        </span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    currentUser,
    unreadCount,
    logout,
    quickDemoLogin,
    openConfirm,
    resetDemoData,
  } = useRideMate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const dashboardHref =
    currentUser?.role === "admin"
      ? "/admin"
      : currentUser?.role === "driver"
      ? "/driver/dashboard"
      : "/passenger/dashboard";

  const handleResetClick = () => {
    openConfirm({
      title: "Reset Demo Data?",
      message:
        "This clears all localStorage changes (created accounts, posted rides, bookings, complaints, and notifications) and restores the original Islamabad & Rawalpindi sample dataset.",
      confirmLabel: "Reset Everything",
      destructive: true,
      onConfirm: () => {
        resetDemoData();
        router.push("/");
      },
    });
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap px-3 py-2 rounded-lg transition-colors ${
      active
        ? "text-blue-600 bg-blue-50/90"
        : "text-slate-600 hover:text-navy hover:bg-slate-100/80"
    }`;

  return (
    <header className="sticky top-0 z-40">
      {/* Slim Demo Notice Bar */}
      <div className="bg-navy text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-600/90 text-white text-[10px] font-bold tracking-wider uppercase shrink-0">
              Demo
            </span>
            <span className="truncate text-[11px] sm:text-xs text-slate-300">
              Frontend demonstration data saved locally in your browser — not real bookings.
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetClick}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-300 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset Demo Data</span>
            <span className="sm:hidden">Reset</span>
          </button>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <nav className="bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8 min-w-0">
            <BrandLogo />
            <div className="hidden lg:flex items-center gap-1">
              <Link
                href="/find-a-ride"
                className={navLinkClass(
                  pathname === "/find-a-ride" || pathname.startsWith("/rides")
                )}
              >
                Find a Ride
              </Link>
              <Link
                href="/post-ride"
                className={navLinkClass(pathname === "/post-ride")}
              >
                Post a Ride
              </Link>
              <Link
                href="/#how-it-works"
                className="text-sm font-medium whitespace-nowrap px-3 py-2 rounded-lg text-slate-600 hover:text-navy hover:bg-slate-100/80 transition-colors"
              >
                How It Works
              </Link>
              {hydrated && currentUser && (
                <>
                  <Link
                    href={dashboardHref}
                    className={navLinkClass(
                      pathname.includes("/dashboard") || pathname === "/admin"
                    )}
                  >
                    Dashboard
                  </Link>
                  {currentUser.role !== "admin" && (
                    <Link
                      href="/bookings"
                      className={navLinkClass(pathname === "/bookings")}
                    >
                      My Bookings
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {!hydrated ? (
              <div className="w-28 h-9 rounded-full bg-slate-100 animate-pulse" />
            ) : currentUser ? (
              <>
                <Link
                  href="/notifications"
                  className={`relative p-2.5 rounded-full transition-colors ${
                    pathname === "/notifications"
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-600 hover:bg-slate-100 hover:text-navy"
                  }`}
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>

                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 hover:border-blue-300 bg-white transition-all cursor-pointer"
                  >
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200"
                    />
                    <span className="text-sm font-semibold text-navy max-w-[120px] truncate">
                      {currentUser.name.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>

                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-elevated py-2 z-50">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-sm font-bold text-navy truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate mb-1.5">
                          {currentUser.email}
                        </p>
                        <RoleBadge role={currentUser.role} />
                      </div>

                      <div className="py-1">
                        <Link
                          href={dashboardHref}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <LayoutDashboard className="w-4 h-4 text-slate-400" />
                          Dashboard
                        </Link>
                        <Link
                          href="/bookings"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <Ticket className="w-4 h-4 text-slate-400" />
                          My Bookings
                        </Link>
                        <Link
                          href="/profile"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <User className="w-4 h-4 text-slate-400" />
                          Profile & Settings
                        </Link>
                        <Link
                          href="/notifications"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center justify-between px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <span className="flex items-center gap-2.5">
                            <Bell className="w-4 h-4 text-slate-400" />
                            Notifications
                          </span>
                          {unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-700 rounded-full tabular-nums">
                              {unreadCount}
                            </span>
                          )}
                        </Link>
                      </div>

                      <div className="border-t border-slate-100 px-4 py-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                          Quick Switch Demo Role
                        </p>
                        <div className="grid grid-cols-3 gap-1">
                          {(["passenger", "driver", "admin"] as const).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => {
                                quickDemoLogin(r);
                                setMenuOpen(false);
                                router.push(
                                  r === "admin"
                                    ? "/admin"
                                    : r === "driver"
                                    ? "/driver/dashboard"
                                    : "/passenger/dashboard"
                                );
                              }}
                              className={`text-[11px] font-semibold py-1 rounded-md capitalize transition-colors cursor-pointer ${
                                currentUser.role === r
                                  ? "bg-blue-600 text-white"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="border-t border-slate-100 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            logout();
                            router.push("/");
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Log Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-slate-700 hover:text-navy px-4 py-2 rounded-full transition-colors whitespace-nowrap"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-full shadow-sm transition-all whitespace-nowrap"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            {hydrated && currentUser && (
              <Link
                href="/notifications"
                className="relative p-2 rounded-full text-slate-600 hover:bg-slate-100"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
            <Link
              href="/find-a-ride"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Search className="w-4 h-4 text-blue-600" /> Find a Ride
            </Link>
            <Link
              href="/post-ride"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <PlusCircle className="w-4 h-4 text-blue-600" /> Post a Ride
            </Link>
            {currentUser ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {currentUser.role === "admin" ? (
                    <Shield className="w-4 h-4 text-blue-600" />
                  ) : currentUser.role === "driver" ? (
                    <Car className="w-4 h-4 text-blue-600" />
                  ) : (
                    <LayoutDashboard className="w-4 h-4 text-blue-600" />
                  )}
                  Dashboard ({currentUser.role})
                </Link>
                <Link
                  href="/bookings"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Ticket className="w-4 h-4 text-blue-600" /> My Bookings
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="w-4 h-4 text-blue-600" /> Profile
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                    router.push("/");
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" /> Log Out
                </button>
              </>
            ) : (
              <div className="pt-2 grid grid-cols-2 gap-2 border-t border-slate-100">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 rounded-full border border-slate-300 text-sm font-semibold text-navy"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 rounded-full bg-blue-600 text-white text-sm font-semibold"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
