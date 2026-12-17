"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Flag,
  Info,
  X,
  XCircle,
} from "lucide-react";
import { useRideMate } from "@/context/RideMateContext";
import type { ComplaintCategory } from "@/types/ridemate";

const COMPLAINT_CATEGORIES: ComplaintCategory[] = [
  "Driver Behavior",
  "Passenger No-Show",
  "Fare Dispute",
  "Vehicle / Safety",
  "Route Deviation",
  "Other",
];

export function GlobalOverlays() {
  const {
    toasts,
    dismissToast,
    confirmConfig,
    closeConfirm,
    reportTarget,
    closeReportModal,
    currentUser,
    submitComplaint,
  } = useRideMate();

  const [category, setCategory] = useState<ComplaintCategory>("Fare Dispute");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || description.trim().length < 10) {
      setFormError("Please enter a subject and at least 10 characters of detail.");
      return;
    }
    const res = submitComplaint({
      category,
      subject,
      description,
      reportedRideId: reportTarget?.rideId,
      reportedUserId: reportTarget?.reportedUserId,
    });
    if (!res.ok) {
      setFormError(res.error || "Unable to submit report.");
      return;
    }
    setSubject("");
    setDescription("");
    setFormError("");
    closeReportModal();
  };

  return (
    <>
      {/* Confirmation Dialog */}
      {confirmConfig && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white shadow-elevated border border-slate-200 p-6 animate-fade-in-up">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmConfig.destructive
                    ? "bg-red-50 text-red-600"
                    : "bg-blue-50 text-blue-600"
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-bold text-lg text-navy">
                  {confirmConfig.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {confirmConfig.message}
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={closeConfirm}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {confirmConfig.cancelLabel || "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmConfig.onConfirm;
                  closeConfirm();
                  fn();
                }}
                className={`px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer transition-colors ${
                  confirmConfig.destructive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {confirmConfig.confirmLabel || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report / Complaint Modal */}
      {reportTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-elevated border border-slate-200 overflow-hidden animate-fade-in-up">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Flag className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-base text-navy">
                    Report Issue or Submit Complaint
                  </h3>
                  {reportTarget.contextLabel && (
                    <p className="text-xs text-slate-500">{reportTarget.contextLabel}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormError("");
                  closeReportModal();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-navy hover:bg-slate-200/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!currentUser ? (
              <div className="p-6 text-center space-y-4">
                <p className="text-sm text-slate-600">
                  Please log in with a demo account to submit a report so the Admin
                  Dashboard can track who reported it and send resolution updates.
                </p>
                <Link
                  href="/login"
                  onClick={closeReportModal}
                  className="inline-flex px-5 py-2.5 rounded-full bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
                >
                  Go to Demo Login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="p-6 space-y-4">
                {formError && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                    {formError}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  >
                    {COMPLAINT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief summary of the issue..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Details
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what happened, location, or fare details..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 resize-none"
                  />
                </div>
                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeReportModal}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => {
          const Icon =
            t.variant === "success"
              ? CheckCircle2
              : t.variant === "error"
              ? XCircle
              : t.variant === "warning"
              ? AlertTriangle
              : Info;
          const colorClass =
            t.variant === "success"
              ? "border-emerald-200 text-emerald-700"
              : t.variant === "error"
              ? "border-red-200 text-red-700"
              : t.variant === "warning"
              ? "border-amber-200 text-amber-700"
              : "border-blue-200 text-blue-700";

          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl bg-white border shadow-elevated animate-fade-in-up ${colorClass}`}
            >
              <Icon className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-navy">{t.title}</p>
                {t.description && (
                  <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="text-slate-400 hover:text-navy p-0.5 cursor-pointer"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
