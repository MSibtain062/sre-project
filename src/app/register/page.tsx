"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Car, UserCheck } from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import { DemoAlertNote } from "@/components/Badges";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useRideMate();

  const [role, setRole] = useState<"passenger" | "driver">("passenger");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [area, setArea] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleColor, setVehicleColor] = useState("White");
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [seatsCapacity, setSeatsCapacity] = useState(4);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !phone.trim() || !password) {
      setError("Please fill in all required account details.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (role === "driver" && !vehicleModel.trim()) {
      setError("Please enter your vehicle make/model to register as a Driver.");
      return;
    }

    const res = register({
      name,
      email,
      phone,
      password,
      role,
      affiliation,
      area,
      vehicle:
        role === "driver"
          ? {
              makeModel: vehicleModel,
              color: vehicleColor,
              plateNumber: vehiclePlate || "ISB-DEMO",
              seatsCapacity,
              year: 2021,
              hasAC: true,
            }
          : undefined,
    });

    if (!res.ok || !res.user) {
      setError(res.error || "Could not create demo account.");
      return;
    }

    router.push(role === "driver" ? "/driver/dashboard" : "/passenger/dashboard");
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
            Join RIDE MATE
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-navy">
            Create Your Demo Account
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Register as a Passenger or Driver to explore Islamabad &amp; Rawalpindi
            ride-sharing workflows.
          </p>
        </div>

        <DemoAlertNote text="Accounts created here are stored locally in browser localStorage for demonstration only." />

        {error && (
          <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Role Switcher */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Select Account Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  id: "passenger" as const,
                  title: "Passenger",
                  desc: "Find rides & book seats",
                  icon: UserCheck,
                },
                {
                  id: "driver" as const,
                  title: "Driver",
                  desc: "Offer rides & split fuel",
                  icon: Car,
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRole(opt.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all flex items-start gap-3 cursor-pointer ${
                    role === opt.id
                      ? "border-blue-600 bg-blue-50/70"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      role === opt.id
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <opt.icon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-display font-bold text-sm text-navy">
                      {opt.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Usman Tariq"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Phone Number (PK) *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-1234567"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usman@example.pk"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Home Area / Sector
              </label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. G-10 Markaz / Saddar"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              University / Workplace
            </label>
            <input
              type="text"
              value={affiliation}
              onChange={(e) => setAffiliation(e.target.value)}
              placeholder="e.g. NUST H-12, FAST, Systems Ltd, Blue Area Office"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>

          {role === "driver" && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Vehicle Information (Driver)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Make &amp; Model *
                  </label>
                  <input
                    type="text"
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="e.g. Honda City 1.2L"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Color
                  </label>
                  <input
                    type="text"
                    value={vehicleColor}
                    onChange={(e) => setVehicleColor(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Plate Number (Demo)
                  </label>
                  <input
                    type="text"
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    placeholder="ISB-000"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Passenger Seat Capacity
                  </label>
                  <select
                    value={seatsCapacity}
                    onChange={(e) => setSeatsCapacity(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} passenger seat(s)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password (min 6 chars) *
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Demo password"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Confirm Password *
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            Create {role === "driver" ? "Driver" : "Passenger"} Account
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-blue-600 hover:underline">
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}
