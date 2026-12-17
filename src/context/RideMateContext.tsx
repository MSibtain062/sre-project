"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { calculateRouteMetrics, getLocationById } from "@/data/locations";
import { STORAGE_KEY, STORE_VERSION, buildSeedData } from "@/data/seedData";
import type {
  BookingRecord,
  ComplaintCategory,
  ComplaintRecord,
  ComplaintStatus,
  DemoUser,
  NotificationCategory,
  NotificationItem,
  RideListing,
  RideMateStoreState,
  UserRole,
  VehicleInfo,
} from "@/types/ridemate";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info" | "warning";
}

export interface ConfirmModalConfig {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

export interface ReportModalTarget {
  rideId?: string;
  reportedUserId?: string;
  contextLabel?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Exclude<UserRole, "admin">;
  affiliation: string;
  area: string;
  vehicle?: Partial<VehicleInfo>;
}

export interface CreateRidePayload {
  originId: string;
  destinationId: string;
  pickupSpot: string;
  dropoffSpot: string;
  date: string;
  departureTime: string;
  totalSeats: number;
  farePerSeat: number;
  acAvailable: boolean;
  womenFriendly: boolean;
  luggageAllowed: boolean;
  notes: string;
}

interface RideMateContextValue {
  hydrated: boolean;
  state: RideMateStoreState;
  currentUser: DemoUser | null;
  unreadCount: number;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (
    title: string,
    variant?: ToastItem["variant"],
    description?: string
  ) => void;

  // Global dialogs
  confirmConfig: ConfirmModalConfig | null;
  openConfirm: (config: ConfirmModalConfig) => void;
  closeConfirm: () => void;
  reportTarget: ReportModalTarget | null;
  openReportModal: (target?: ReportModalTarget) => void;
  closeReportModal: () => void;

  // Helpers
  getUserById: (id: string) => DemoUser | undefined;
  getRideById: (id: string) => RideListing | undefined;

  // FR-01: Auth
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: DemoUser };
  quickDemoLogin: (role: UserRole) => DemoUser | null;
  register: (payload: RegisterPayload) => { ok: boolean; error?: string; user?: DemoUser };
  logout: () => void;

  // FR-02: Rides
  createRide: (payload: CreateRidePayload) => { ok: boolean; ride?: RideListing; error?: string };
  updateRide: (
    rideId: string,
    patch: Partial<
      Pick<
        RideListing,
        | "departureTime"
        | "date"
        | "farePerSeat"
        | "totalSeats"
        | "pickupSpot"
        | "dropoffSpot"
        | "notes"
        | "acAvailable"
        | "womenFriendly"
        | "luggageAllowed"
      >
    >
  ) => { ok: boolean; error?: string };
  cancelRide: (rideId: string, reason?: string) => void;
  completeRide: (rideId: string) => void;

  // FR-06 to FR-09: Bookings
  requestBooking: (
    rideId: string,
    seatsRequested: number,
    pickupNote: string
  ) => { ok: boolean; error?: string; booking?: BookingRecord };
  acceptBooking: (bookingId: string, decisionNote?: string) => { ok: boolean; error?: string };
  rejectBooking: (bookingId: string, decisionNote?: string) => void;
  cancelBooking: (bookingId: string, reason?: string) => void;

  // FR-10: Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // FR-11: Profile
  updateProfile: (
    patch: Partial<
      Pick<
        DemoUser,
        | "name"
        | "phone"
        | "affiliation"
        | "area"
        | "bio"
        | "emergencyContact"
        | "preferredTime"
        | "vehicle"
      >
    >
  ) => void;
  changeDemoPassword: (currentPwd: string, newPwd: string) => { ok: boolean; error?: string };

  // FR-12 & Complaints
  submitComplaint: (payload: {
    category: ComplaintCategory;
    subject: string;
    description: string;
    reportedRideId?: string;
    reportedUserId?: string;
  }) => { ok: boolean; error?: string };
  updateComplaintStatus: (
    complaintId: string,
    status: ComplaintStatus,
    resolutionNote?: string
  ) => void;
  toggleUserVerified: (userId: string) => void;
  toggleUserStatus: (userId: string) => void;
  adminCancelRide: (rideId: string, reason?: string) => void;

  // Reset Demo Data
  resetDemoData: () => void;
}

const RideMateContext = createContext<RideMateContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function makeNotification(
  userId: string,
  title: string,
  message: string,
  category: NotificationCategory,
  link?: string
): NotificationItem {
  return {
    id: makeId("n"),
    userId,
    title,
    message,
    category,
    read: false,
    link,
    createdAt: new Date().toISOString(),
  };
}

export function RideMateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<RideMateStoreState>(() => buildSeedData());
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmModalConfig | null>(null);
  const [reportTarget, setReportTarget] = useState<ReportModalTarget | null>(null);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as RideMateStoreState;
        if (
          parsed &&
          parsed.version === STORE_VERSION &&
          Array.isArray(parsed.users) &&
          Array.isArray(parsed.rides)
        ) {
          setState(parsed);
        }
      }
    } catch {
      // Ignore corrupt storage and keep fresh seed data
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota or private mode fallback
    }
  }, [state, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, variant: ToastItem["variant"] = "info", description?: string) => {
      const id = makeId("t");
      setToasts((prev) => [...prev.slice(-3), { id, title, variant, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const openConfirm = useCallback((config: ConfirmModalConfig) => {
    setConfirmConfig(config);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmConfig(null);
  }, []);

  const openReportModal = useCallback((target: ReportModalTarget = {}) => {
    setReportTarget(target);
  }, []);

  const closeReportModal = useCallback(() => {
    setReportTarget(null);
  }, []);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) ?? null;
  }, [state.currentUserId, state.users]);

  const unreadCount = useMemo(() => {
    if (!currentUser) return 0;
    return state.notifications.filter((n) => n.userId === currentUser.id && !n.read).length;
  }, [state.notifications, currentUser]);

  const getUserById = useCallback(
    (id: string) => state.users.find((u) => u.id === id),
    [state.users]
  );

  const getRideById = useCallback(
    (id: string) => state.rides.find((r) => r.id === id),
    [state.rides]
  );

  // FR-01: Auth
  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const user = state.users.find((u) => u.email.toLowerCase() === normalized);
      if (!user) {
        return { ok: false, error: "No demo account found for that email address." };
      }
      if (user.password !== password) {
        return { ok: false, error: "Incorrect password. Try one of the demo credentials." };
      }
      if (user.status === "suspended") {
        return {
          ok: false,
          error: "This demo account is suspended by an Administrator. Reset Demo Data or use another account.",
        };
      }
      setState((prev) => ({ ...prev, currentUserId: user.id }));
      pushToast(`Welcome back, ${user.name.split(" ")[0]}!`, "success", `Signed in as ${user.role.toUpperCase()} (demo mode)`);
      return { ok: true, user };
    },
    [state.users, pushToast]
  );

  const quickDemoLogin = useCallback(
    (role: UserRole) => {
      const user =
        state.users.find((u) => u.role === role && u.status === "active") ??
        state.users.find((u) => u.role === role);
      if (!user) return null;
      if (user.status === "suspended") {
        pushToast("Demo account suspended", "warning", "Reactivate it in Admin or click Reset Demo Data.");
        return null;
      }
      setState((prev) => ({ ...prev, currentUserId: user.id }));
      pushToast(`Switched to ${user.name}`, "success", `Demo ${role.toUpperCase()} session active`);
      return user;
    },
    [state.users, pushToast]
  );

  const register = useCallback(
    (payload: RegisterPayload) => {
      const normalized = payload.email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: "An account with this email already exists in the demo." };
      }

      const newUserId = makeId("u");
      const newUser: DemoUser = {
        id: newUserId,
        name: payload.name.trim(),
        email: normalized,
        password: payload.password,
        phone: payload.phone.trim(),
        role: payload.role,
        avatar:
          payload.role === "driver"
            ? "/images/driver-ali.png"
            : "/images/passenger-sara.png",
        affiliation: payload.affiliation.trim() || "Islamabad / Rawalpindi Commuter",
        area: payload.area.trim() || "Islamabad",
        bio: "New RIDE MATE demo member travelling across Islamabad & Rawalpindi.",
        verified: false,
        status: "active",
        rating: 5.0,
        totalTrips: 0,
        memberSince: new Date().toLocaleDateString("en-US", {
          month: "short",
          year: "numeric",
        }),
        vehicle:
          payload.role === "driver"
            ? {
                makeModel: payload.vehicle?.makeModel?.trim() || "Toyota Corolla",
                year: payload.vehicle?.year || 2020,
                color: payload.vehicle?.color?.trim() || "White",
                plateNumber: payload.vehicle?.plateNumber?.trim() || "ISB-DEMO",
                seatsCapacity: payload.vehicle?.seatsCapacity || 4,
                hasAC: payload.vehicle?.hasAC ?? true,
                photo: "/images/car-corolla.png",
              }
            : undefined,
      };

      const welcomeNotif = makeNotification(
        newUserId,
        "Welcome to RIDE MATE (Demo)",
        `Your demo ${payload.role} account is ready. Remember: all listings and bookings stay in your browser.`,
        "system",
        payload.role === "driver" ? "/driver/dashboard" : "/passenger/dashboard"
      );

      setState((prev) => ({
        ...prev,
        currentUserId: newUserId,
        users: [newUser, ...prev.users],
        notifications: [welcomeNotif, ...prev.notifications],
      }));

      pushToast("Demo account created!", "success", `Welcome aboard, ${newUser.name}.`);
      return { ok: true, user: newUser };
    },
    [state.users, pushToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    pushToast("Signed out", "info", "You can sign back in anytime using demo credentials.");
  }, [pushToast]);

  // FR-02: Create Ride
  const createRide = useCallback(
    (payload: CreateRidePayload) => {
      if (!currentUser) {
        return { ok: false, error: "Please log in as a Driver to post a ride." };
      }
      if (currentUser.role !== "driver") {
        return { ok: false, error: "Only Driver accounts can post ride listings." };
      }
      if (payload.originId === payload.destinationId) {
        return { ok: false, error: "Origin and destination must be different locations." };
      }
      const originLoc = getLocationById(payload.originId);
      const destLoc = getLocationById(payload.destinationId);
      if (!originLoc || !destLoc) {
        return { ok: false, error: "Please choose valid Islamabad/Rawalpindi locations." };
      }

      const metrics = calculateRouteMetrics(payload.originId, payload.destinationId);
      const newRide: RideListing = {
        id: makeId("r"),
        driverId: currentUser.id,
        originId: originLoc.id,
        originName: originLoc.name,
        destinationId: destLoc.id,
        destinationName: destLoc.name,
        pickupSpot: payload.pickupSpot.trim() || originLoc.landmark,
        dropoffSpot: payload.dropoffSpot.trim() || destLoc.landmark,
        corridor: metrics.corridor,
        stops: metrics.stops,
        distanceKm: metrics.distanceKm,
        durationMin: metrics.durationMin,
        date: payload.date,
        departureTime: payload.departureTime,
        totalSeats: payload.totalSeats,
        availableSeats: payload.totalSeats,
        farePerSeat: payload.farePerSeat,
        soloEstimate: metrics.soloEstimate,
        status: "active",
        acAvailable: payload.acAvailable,
        womenFriendly: payload.womenFriendly,
        luggageAllowed: payload.luggageAllowed,
        notes: payload.notes.trim() || "Punctual departure. Message in pickup note for stop requests.",
        vehiclePhoto: currentUser.vehicle?.photo || "/images/car-corolla.png",
        createdAt: new Date().toISOString(),
      };

      const notif = makeNotification(
        currentUser.id,
        "Ride Listing Published",
        `${originLoc.shortName} → ${destLoc.shortName} on ${payload.date} at ${payload.departureTime} is now live in search.`,
        "ride_update",
        `/rides/${newRide.id}`
      );

      setState((prev) => ({
        ...prev,
        rides: [newRide, ...prev.rides],
        notifications: [notif, ...prev.notifications],
      }));

      pushToast("Ride posted successfully!", "success", `${originLoc.shortName} → ${destLoc.shortName}`);
      return { ok: true, ride: newRide };
    },
    [currentUser, pushToast]
  );

  // Update Ride
  const updateRide = useCallback(
    (
      rideId: string,
      patch: Partial<
        Pick<
          RideListing,
          | "departureTime"
          | "date"
          | "farePerSeat"
          | "totalSeats"
          | "pickupSpot"
          | "dropoffSpot"
          | "notes"
          | "acAvailable"
          | "womenFriendly"
          | "luggageAllowed"
        >
      >
    ) => {
      const target = state.rides.find((r) => r.id === rideId);
      if (!target) return { ok: false, error: "Ride not found." };

      const acceptedSeats = state.bookings
        .filter((b) => b.rideId === rideId && b.status === "accepted")
        .reduce((acc, b) => acc + b.seatsRequested, 0);

      const newTotal = patch.totalSeats ?? target.totalSeats;
      if (newTotal < acceptedSeats) {
        return {
          ok: false,
          error: `Cannot reduce total seats below ${acceptedSeats} already accepted seats.`,
        };
      }

      const newAvailable = newTotal - acceptedSeats;
      const newStatus =
        target.status === "cancelled" || target.status === "completed"
          ? target.status
          : newAvailable === 0
          ? "full"
          : "active";

      const affectedPassengerIds = Array.from(
        new Set(
          state.bookings
            .filter(
              (b) =>
                b.rideId === rideId &&
                (b.status === "accepted" || b.status === "pending")
            )
            .map((b) => b.passengerId)
        )
      );

      const updateNotifs = affectedPassengerIds.map((pid) =>
        makeNotification(
          pid,
          `Ride Updated — ${target.originName.split(" ")[0]} → ${target.destinationName.split(" ")[0]}`,
          "The driver updated departure details or fare share for this ride. Check your booking details.",
          "ride_update",
          `/rides/${rideId}`
        )
      );

      setState((prev) => ({
        ...prev,
        rides: prev.rides.map((r) =>
          r.id === rideId
            ? { ...r, ...patch, totalSeats: newTotal, availableSeats: newAvailable, status: newStatus }
            : r
        ),
        notifications: [...updateNotifs, ...prev.notifications],
      }));

      pushToast("Ride updated", "success", affectedPassengerIds.length ? `${affectedPassengerIds.length} passenger(s) notified.` : undefined);
      return { ok: true };
    },
    [state.rides, state.bookings, pushToast]
  );

  // Cancel Ride
  const cancelRide = useCallback(
    (rideId: string, reason = "Cancelled by driver") => {
      const target = state.rides.find((r) => r.id === rideId);
      if (!target) return;

      const affected = state.bookings.filter(
        (b) => b.rideId === rideId && (b.status === "pending" || b.status === "accepted")
      );
      const notifs = affected.map((b) =>
        makeNotification(
          b.passengerId,
          "Ride Cancelled by Driver",
          `${target.originName} → ${target.destinationName} (${target.departureTime}) has been cancelled. Reason: ${reason}`,
          "ride_update",
          "/bookings"
        )
      );

      setState((prev) => ({
        ...prev,
        rides: prev.rides.map((r) =>
          r.id === rideId ? { ...r, status: "cancelled", availableSeats: 0 } : r
        ),
        bookings: prev.bookings.map((b) =>
          b.rideId === rideId && (b.status === "pending" || b.status === "accepted")
            ? {
                ...b,
                status: "cancelled",
                decisionNote: reason,
                updatedAt: new Date().toISOString(),
              }
            : b
        ),
        notifications: [...notifs, ...prev.notifications],
      }));

      pushToast("Ride cancelled", "warning", affected.length ? `${affected.length} affected booking(s) notified.` : undefined);
    },
    [state.rides, state.bookings, pushToast]
  );

  // Complete Ride
  const completeRide = useCallback(
    (rideId: string) => {
      const target = state.rides.find((r) => r.id === rideId);
      if (!target) return;

      const acceptedBookings = state.bookings.filter(
        (b) => b.rideId === rideId && b.status === "accepted"
      );
      const notifs = acceptedBookings.map((b) =>
        makeNotification(
          b.passengerId,
          "Trip Completed — Thank You!",
          `Your carpool ${target.originName} → ${target.destinationName} is marked completed.`,
          "ride_update",
          "/bookings"
        )
      );

      setState((prev) => ({
        ...prev,
        rides: prev.rides.map((r) => (r.id === rideId ? { ...r, status: "completed" } : r)),
        bookings: prev.bookings.map((b) =>
          b.rideId === rideId && b.status === "accepted"
            ? { ...b, status: "completed", updatedAt: new Date().toISOString() }
            : b.rideId === rideId && b.status === "pending"
            ? { ...b, status: "rejected", decisionNote: "Ride completed before review", updatedAt: new Date().toISOString() }
            : b
        ),
        users: prev.users.map((u) => {
          if (u.id === target.driverId) return { ...u, totalTrips: u.totalTrips + 1 };
          if (acceptedBookings.some((b) => b.passengerId === u.id)) {
            return { ...u, totalTrips: u.totalTrips + 1 };
          }
          return u;
        }),
        notifications: [...notifs, ...prev.notifications],
      }));

      pushToast("Ride marked as completed", "success", "Passenger trip histories updated.");
    },
    [state.rides, state.bookings, pushToast]
  );

  // FR-06: Request Booking
  const requestBooking = useCallback(
    (rideId: string, seatsRequested: number, pickupNote: string) => {
      if (!currentUser) {
        return { ok: false, error: "Please log in first to request seats." };
      }
      const ride = state.rides.find((r) => r.id === rideId);
      if (!ride) return { ok: false, error: "Ride listing not found." };
      if (ride.driverId === currentUser.id) {
        return { ok: false, error: "You cannot book seats on your own ride." };
      }
      if (ride.status !== "active" || ride.availableSeats <= 0) {
        return { ok: false, error: "This ride currently has no seats available." };
      }
      if (seatsRequested < 1 || seatsRequested > ride.availableSeats) {
        return {
          ok: false,
          error: `Only ${ride.availableSeats} seat(s) left. Cannot request ${seatsRequested}.`,
        };
      }
      const existing = state.bookings.find(
        (b) =>
          b.rideId === rideId &&
          b.passengerId === currentUser.id &&
          (b.status === "pending" || b.status === "accepted")
      );
      if (existing) {
        return {
          ok: false,
          error: `You already have an active ${existing.status} booking on this ride.`,
        };
      }

      const now = new Date().toISOString();
      const newBooking: BookingRecord = {
        id: makeId("b"),
        rideId: ride.id,
        passengerId: currentUser.id,
        driverId: ride.driverId,
        seatsRequested,
        totalFare: seatsRequested * ride.farePerSeat,
        pickupNote: pickupNote.trim() || "Standard pickup point listed.",
        status: "pending",
        createdAt: now,
        updatedAt: now,
      };

      const driverNotif = makeNotification(
        ride.driverId,
        `New Seat Request from ${currentUser.name}`,
        `${currentUser.name} requested ${seatsRequested} seat(s) on ${ride.originName} → ${ride.destinationName} (${ride.departureTime}).`,
        "booking",
        "/driver/dashboard"
      );
      const passengerNotif = makeNotification(
        currentUser.id,
        "Booking Request Sent",
        `Your request for ${seatsRequested} seat(s) (PKR ${newBooking.totalFare}) is pending driver approval.`,
        "booking",
        "/bookings"
      );

      setState((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        notifications: [driverNotif, passengerNotif, ...prev.notifications],
      }));

      pushToast("Seat request sent!", "success", "Awaiting driver confirmation (see My Bookings).");
      return { ok: true, booking: newBooking };
    },
    [currentUser, state.rides, state.bookings, pushToast]
  );

  // FR-07 & FR-08: Accept Booking (atomically updates available seats)
  const acceptBooking = useCallback(
    (bookingId: string, decisionNote = "Seat confirmed! Please arrive 5 minutes early.") => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking || booking.status !== "pending") {
        return { ok: false, error: "Booking is no longer pending." };
      }
      const ride = state.rides.find((r) => r.id === booking.rideId);
      if (!ride || ride.status === "cancelled" || ride.status === "completed") {
        return { ok: false, error: "Associated ride is no longer active." };
      }
      if (ride.availableSeats < booking.seatsRequested) {
        return {
          ok: false,
          error: `Only ${ride.availableSeats} seat(s) available — cannot accept ${booking.seatsRequested}.`,
        };
      }

      const nextSeats = ride.availableSeats - booking.seatsRequested;
      const passengerNotif = makeNotification(
        booking.passengerId,
        "Booking Accepted!",
        `Your ${booking.seatsRequested}-seat booking for ${ride.originName} → ${ride.destinationName} (${ride.departureTime}) is confirmed. ${decisionNote}`,
        "booking",
        "/bookings"
      );

      setState((prev) => ({
        ...prev,
        rides: prev.rides.map((r) =>
          r.id === ride.id
            ? { ...r, availableSeats: nextSeats, status: nextSeats === 0 ? "full" : "active" }
            : r
        ),
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? { ...b, status: "accepted", decisionNote, updatedAt: new Date().toISOString() }
            : b
        ),
        notifications: [passengerNotif, ...prev.notifications],
      }));

      pushToast("Booking accepted!", "success", `${nextSeats} seat(s) remaining on this ride.`);
      return { ok: true };
    },
    [state.bookings, state.rides, pushToast]
  );

  // FR-07: Reject Booking
  const rejectBooking = useCallback(
    (bookingId: string, decisionNote = "Sorry, unable to accommodate this request.") => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return;
      const ride = state.rides.find((r) => r.id === booking.rideId);

      const passengerNotif = makeNotification(
        booking.passengerId,
        "Booking Request Declined",
        ride
          ? `Your request for ${ride.originName} → ${ride.destinationName} was declined. Note: ${decisionNote}`
          : `Your booking request was declined. Note: ${decisionNote}`,
        "booking",
        "/bookings"
      );

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? { ...b, status: "rejected", decisionNote, updatedAt: new Date().toISOString() }
            : b
        ),
        notifications: [passengerNotif, ...prev.notifications],
      }));

      pushToast("Booking declined", "info", "Passenger has been notified.");
    },
    [state.bookings, state.rides, pushToast]
  );

  // FR-08 & FR-09: Cancel Booking (restores seats if previously accepted!)
  const cancelBooking = useCallback(
    (bookingId: string, reason = "Cancelled by user") => {
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return;
      const ride = state.rides.find((r) => r.id === booking.rideId);
      const wasAccepted = booking.status === "accepted";

      const isDriverCancelling = currentUser?.id === booking.driverId;
      const notifyTargetId = isDriverCancelling ? booking.passengerId : booking.driverId;

      const notif = makeNotification(
        notifyTargetId,
        isDriverCancelling ? "Confirmed Booking Cancelled" : "Passenger Cancelled Booking",
        ride
          ? `${booking.seatsRequested} seat(s) on ${ride.originName} → ${ride.destinationName} (${ride.departureTime}) were cancelled.${wasAccepted ? " Seats restored." : ""} Reason: ${reason}`
          : `Booking cancelled. Reason: ${reason}`,
        "booking",
        isDriverCancelling ? "/bookings" : "/driver/dashboard"
      );

      setState((prev) => ({
        ...prev,
        rides: prev.rides.map((r) => {
          if (!ride || r.id !== ride.id || !wasAccepted) return r;
          if (r.status === "cancelled" || r.status === "completed") return r;
          const restored = Math.min(r.totalSeats, r.availableSeats + booking.seatsRequested);
          return { ...r, availableSeats: restored, status: restored > 0 ? "active" : r.status };
        }),
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? { ...b, status: "cancelled", decisionNote: reason, updatedAt: new Date().toISOString() }
            : b
        ),
        notifications: [notif, ...prev.notifications],
      }));

      pushToast(
        "Booking cancelled",
        "warning",
        wasAccepted ? "Available seats were restored automatically." : undefined
      );
    },
    [state.bookings, state.rides, currentUser, pushToast]
  );

  // FR-10: Notifications
  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, read: true } : n
      ),
    }));
    pushToast("All notifications marked as read", "info");
  }, [currentUser, pushToast]);

  // FR-11: Profile
  const updateProfile = useCallback(
    (
      patch: Partial<
        Pick<
          DemoUser,
          | "name"
          | "phone"
          | "affiliation"
          | "area"
          | "bio"
          | "emergencyContact"
          | "preferredTime"
          | "vehicle"
        >
      >
    ) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)),
      }));
      pushToast("Profile saved", "success", "Changes stored locally in your browser.");
    },
    [currentUser, pushToast]
  );

  const changeDemoPassword = useCallback(
    (currentPwd: string, newPwd: string) => {
      if (!currentUser) return { ok: false, error: "Not signed in." };
      if (currentUser.password !== currentPwd) {
        return { ok: false, error: "Current demo password is incorrect." };
      }
      if (newPwd.length < 6) {
        return { ok: false, error: "New password must be at least 6 characters." };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, password: newPwd } : u
        ),
      }));
      pushToast("Demo password updated", "success");
      return { ok: true };
    },
    [currentUser, pushToast]
  );

  // FR-12 & Complaints
  const submitComplaint = useCallback(
    (payload: {
      category: ComplaintCategory;
      subject: string;
      description: string;
      reportedRideId?: string;
      reportedUserId?: string;
    }) => {
      if (!currentUser) {
        return { ok: false, error: "Please log in to submit a report or complaint." };
      }
      const now = new Date().toISOString();
      const newComplaint: ComplaintRecord = {
        id: makeId("c"),
        reporterId: currentUser.id,
        reportedRideId: payload.reportedRideId,
        reportedUserId: payload.reportedUserId,
        category: payload.category,
        subject: payload.subject.trim(),
        description: payload.description.trim(),
        status: "open",
        createdAt: now,
        updatedAt: now,
      };
      const admins = state.users.filter((u) => u.role === "admin");
      const adminNotifs = admins.map((a) =>
        makeNotification(
          a.id,
          `New Report: ${payload.category}`,
          `${currentUser.name} submitted "${payload.subject.trim()}". Review in Admin Dashboard.`,
          "complaint",
          "/admin"
        )
      );
      setState((prev) => ({
        ...prev,
        complaints: [newComplaint, ...prev.complaints],
        notifications: [...adminNotifs, ...prev.notifications],
      }));
      pushToast("Report submitted", "success", "Admins can now review this inside the Admin Dashboard.");
      return { ok: true };
    },
    [currentUser, state.users, pushToast]
  );

  const updateComplaintStatus = useCallback(
    (complaintId: string, status: ComplaintStatus, resolutionNote?: string) => {
      const target = state.complaints.find((c) => c.id === complaintId);
      if (!target) return;

      const notif = makeNotification(
        target.reporterId,
        `Report Update — ${status.toUpperCase()}`,
        `Your report "${target.subject}" is now marked ${status}.${resolutionNote ? ` Note: ${resolutionNote}` : ""}`,
        "complaint",
        "/notifications"
      );

      setState((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                status,
                resolutionNote: resolutionNote ?? c.resolutionNote,
                updatedAt: new Date().toISOString(),
              }
            : c
        ),
        notifications: [notif, ...prev.notifications],
      }));
      pushToast("Complaint updated", "success", `Status set to ${status}.`);
    },
    [state.complaints, pushToast]
  );

  const toggleUserVerified = useCallback(
    (userId: string) => {
      const target = state.users.find((u) => u.id === userId);
      if (!target) return;
      const next = !target.verified;
      const notif = makeNotification(
        userId,
        next ? "Account Verified (Demo)" : "Verification Removed",
        next
          ? "Your demo RIDE MATE profile now displays the verified commuter badge."
          : "An administrator updated your demo verification status.",
        "system",
        "/profile"
      );
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, verified: next } : u)),
        notifications: [notif, ...prev.notifications],
      }));
      pushToast(next ? "User verified" : "Verification revoked", "info", target.name);
    },
    [state.users, pushToast]
  );

  const toggleUserStatus = useCallback(
    (userId: string) => {
      const target = state.users.find((u) => u.id === userId);
      if (!target || target.role === "admin") return;
      const next = target.status === "active" ? "suspended" : "active";
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, status: next } : u)),
      }));
      pushToast(
        next === "suspended" ? "Demo user suspended" : "Demo user reactivated",
        next === "suspended" ? "warning" : "success",
        target.name
      );
    },
    [state.users, pushToast]
  );

  const adminCancelRide = useCallback(
    (rideId: string, reason = "Removed by Administrator during demo moderation") => {
      cancelRide(rideId, reason);
    },
    [cancelRide]
  );

  const resetDemoData = useCallback(() => {
    const fresh = buildSeedData();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast("Demo data reset", "info", "Restored original Islamabad & Rawalpindi sample data.");
  }, [pushToast]);

  const value = useMemo<RideMateContextValue>(
    () => ({
      hydrated,
      state,
      currentUser,
      unreadCount,
      toasts,
      dismissToast,
      pushToast,
      confirmConfig,
      openConfirm,
      closeConfirm,
      reportTarget,
      openReportModal,
      closeReportModal,
      getUserById,
      getRideById,
      login,
      quickDemoLogin,
      register,
      logout,
      createRide,
      updateRide,
      cancelRide,
      completeRide,
      requestBooking,
      acceptBooking,
      rejectBooking,
      cancelBooking,
      markNotificationRead,
      markAllNotificationsRead,
      updateProfile,
      changeDemoPassword,
      submitComplaint,
      updateComplaintStatus,
      toggleUserVerified,
      toggleUserStatus,
      adminCancelRide,
      resetDemoData,
    }),
    [
      hydrated,
      state,
      currentUser,
      unreadCount,
      toasts,
      dismissToast,
      pushToast,
      confirmConfig,
      openConfirm,
      closeConfirm,
      reportTarget,
      openReportModal,
      closeReportModal,
      getUserById,
      getRideById,
      login,
      quickDemoLogin,
      register,
      logout,
      createRide,
      updateRide,
      cancelRide,
      completeRide,
      requestBooking,
      acceptBooking,
      rejectBooking,
      cancelBooking,
      markNotificationRead,
      markAllNotificationsRead,
      updateProfile,
      changeDemoPassword,
      submitComplaint,
      updateComplaintStatus,
      toggleUserVerified,
      toggleUserStatus,
      adminCancelRide,
      resetDemoData,
    ]
  );

  return <RideMateContext.Provider value={value}>{children}</RideMateContext.Provider>;
}

export function useRideMate() {
  const ctx = useContext(RideMateContext);
  if (!ctx) {
    throw new Error("useRideMate must be used inside RideMateProvider");
  }
  return ctx;
}
