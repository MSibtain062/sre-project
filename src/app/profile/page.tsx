"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Car,
  CheckCircle2,
  KeyRound,
  Save,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { formatPKR, formatShortDate } from "@/lib/matching";
import { RoleGate } from "@/components/RoleGate";
import { RoleBadge, StatusBadge, VerifiedBadge } from "@/components/Badges";

export default function ProfilePage() {
  const {
    state,
    currentUser,
    getRideById,
    updateProfile,
    changeDemoPassword,
  } = useRideMate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [area, setArea] = useState("");
  const [bio, setBio] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [preferredTime, setPreferredTime] = useState("08:00");

  // Driver vehicle fields
  const [makeModel, setMakeModel] = useState("");
  const [color, setColor] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [seatsCapacity, setSeatsCapacity] = useState(4);

  // Demo password
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [pwdMsg, setPwdMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setPhone(currentUser.phone);
    setAffiliation(currentUser.affiliation);
    setArea(currentUser.area);
    setBio(currentUser.bio);
    setEmergencyContact(currentUser.emergencyContact || "");
    setPreferredTime(currentUser.preferredTime || "08:00");
    if (currentUser.vehicle) {
      setMakeModel(currentUser.vehicle.makeModel);
      setColor(currentUser.vehicle.color);
      setPlateNumber(currentUser.vehicle.plateNumber);
      setSeatsCapacity(currentUser.vehicle.seatsCapacity);
    }
  }, [currentUser]);

  const rideHistory = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === "driver") {
      return state.rides.filter((r) => r.driverId === currentUser.id);
    }
    return state.bookings
      .filter((b) => b.passengerId === currentUser.id)
      .map((b) => ({ booking: b, ride: getRideById(b.rideId) }));
  }, [state.rides, state.bookings, currentUser, getRideById]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      affiliation: affiliation.trim(),
      area: area.trim(),
      bio: bio.trim(),
      emergencyContact: emergencyContact.trim(),
      preferredTime,
      vehicle:
        currentUser?.role === "driver"
          ? {
              makeModel: makeModel.trim() || "Toyota Corolla",
              color: color.trim() || "White",
              plateNumber: plateNumber.trim() || "ISB-DEMO",
              seatsCapacity,
              year: currentUser.vehicle?.year || 2021,
              hasAC: currentUser.vehicle?.hasAC ?? true,
              photo: currentUser.vehicle?.photo || "/images/car-corolla.png",
            }
          : undefined,
    });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    const res = changeDemoPassword(curPwd, newPwd);
    if (!res.ok) {
      setPwdMsg({ type: "err", text: res.error || "Failed to update password." });
      return;
    }
    setCurPwd("");
    setNewPwd("");
    setPwdMsg({ type: "ok", text: "Demo password updated in localStorage!" });
  };

  return (
    <RoleGate
      allowedRoles={["passenger", "driver", "admin"]}
      title="Profile & Settings"
      description="Sign in with a demo account to view and edit your profile information, vehicle details, and ride history."
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Profile Header Card */}
        <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={currentUser?.avatar || "/images/passenger-sara.png"}
              alt={currentUser?.name || "Profile"}
              className="w-20 h-20 rounded-2xl object-cover ring-2 ring-blue-100 shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display font-extrabold text-2xl text-navy">
                  {currentUser?.name}
                </h1>
                {currentUser && <RoleBadge role={currentUser.role} />}
                {currentUser?.verified && <VerifiedBadge label="Demo Verified" />}
              </div>
              <p className="text-sm text-slate-600 mt-1">{currentUser?.email}</p>
              <div className="flex items-center gap-4 text-xs text-slate-500 mt-1.5 tabular-nums">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {currentUser?.rating.toFixed(2)} rating
                </span>
                <span>{currentUser?.totalTrips} demo trips</span>
                <span>Member since {currentUser?.memberSince}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 max-w-xs">
            <p className="font-bold flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Trust Indicators (Demo)
            </p>
            <p className="text-emerald-800">
              {currentUser?.verified
                ? "Sample verification badge active (Email & Campus/Office ID demo verified)."
                : "Pending demo verification — an Admin can verify this profile inside /admin."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Edit Form */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-5"
          >
            <h2 className="font-display font-bold text-lg text-navy">
              Personal Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Home Sector / Area
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Preferred Commute Time
                </label>
                <input
                  type="time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  University / Workplace Affiliation
                </label>
                <input
                  type="text"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Emergency Contact (Demo)
                </label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="0300-XXXXXXX"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Short Bio / Commute Preferences
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-navy resize-none"
                />
              </div>
            </div>

            {currentUser?.role === "driver" && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
                  <Car className="w-4 h-4" /> Vehicle Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Make &amp; Model
                    </label>
                    <input
                      type="text"
                      value={makeModel}
                      onChange={(e) => setMakeModel(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Color
                    </label>
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Plate Number (Demo)
                    </label>
                    <input
                      type="text"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Seat Capacity
                    </label>
                    <select
                      value={seatsCapacity}
                      onChange={(e) => setSeatsCapacity(Number(e.target.value))}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy"
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n} seats
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" /> Save Profile Changes
            </button>
          </form>

          {/* Right Column: Ride History + Password */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-4">
              <h2 className="font-display font-bold text-lg text-navy">
                Recent Ride History
              </h2>
              {rideHistory.length === 0 ? (
                <p className="text-xs text-slate-500">No rides recorded yet.</p>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {currentUser?.role === "driver"
                    ? (rideHistory as typeof state.rides).map((r) => (
                        <Link
                          key={r.id}
                          href={`/rides/${r.id}`}
                          className="block rounded-xl border border-slate-200 hover:border-blue-300 p-3 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <StatusBadge status={r.status} />
                            <span className="text-xs font-bold text-blue-600 tabular-nums">
                              {formatPKR(r.farePerSeat)}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-navy truncate">
                            {r.originName} → {r.destinationName}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                            {formatShortDate(r.date)} · {r.availableSeats}/{r.totalSeats} open
                          </p>
                        </Link>
                      ))
                    : (
                        rideHistory as Array<{
                          booking: (typeof state.bookings)[number];
                          ride: (typeof state.rides)[number] | undefined;
                        }>
                      ).map(({ booking, ride }) => (
                        <Link
                          key={booking.id}
                          href={ride ? `/rides/${ride.id}` : "/bookings"}
                          className="block rounded-xl border border-slate-200 hover:border-blue-300 p-3 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <StatusBadge status={booking.status} />
                            <span className="text-xs font-bold text-blue-600 tabular-nums">
                              {formatPKR(booking.totalFare)}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-navy truncate">
                            {ride
                              ? `${ride.originName} → ${ride.destinationName}`
                              : "Ride listing"}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                            {ride ? formatShortDate(ride.date) : ""} ·{" "}
                            {booking.seatsRequested} seat(s)
                          </p>
                        </Link>
                      ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handlePasswordChange}
              className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-4"
            >
              <h2 className="font-display font-bold text-lg text-navy flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-blue-600" />
                Change Demo Password
              </h2>
              {pwdMsg && (
                <div
                  className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                    pwdMsg.type === "ok"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {pwdMsg.type === "ok" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {pwdMsg.text}
                </div>
              )}
              <input
                type="password"
                value={curPwd}
                onChange={(e) => setCurPwd(e.target.value)}
                placeholder="Current demo password"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-navy"
              />
              <input
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="New demo password (min 6 chars)"
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-navy"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-navy cursor-pointer"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      </div>
    </RoleGate>
  );
}
