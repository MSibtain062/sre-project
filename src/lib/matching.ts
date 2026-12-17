import { getLocationById } from "@/data/locations";
import type {
  DemoUser,
  RideListing,
  RideMatchResult,
  SearchFilters,
} from "@/types/ridemate";

export function parseTimeToMinutes(timeStr: string): number | null {
  if (!timeStr || !timeStr.includes(":")) return null;
  const [h, m] = timeStr.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr) return "";
  const [hRaw, mRaw] = timeStr.split(":").map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return timeStr;
  const period = hRaw >= 12 ? "PM" : "AM";
  const h = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h}:${String(mRaw).padStart(2, "0")} ${period}`;
}

export function formatPKR(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return "";
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const tmrw = new Date();
  tmrw.setDate(tmrw.getDate() + 1);
  const tmrwStr = `${tmrw.getFullYear()}-${String(tmrw.getMonth() + 1).padStart(2, "0")}-${String(tmrw.getDate()).padStart(2, "0")}`;
  const yest = new Date();
  yest.setDate(yest.getDate() - 1);
  const yestStr = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, "0")}-${String(yest.getDate()).padStart(2, "0")}`;

  if (dateStr === todayStr) return "Today";
  if (dateStr === tmrwStr) return "Tomorrow";
  if (dateStr === yestStr) return "Yesterday";

  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function getTodayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function matchAndFilterRides(
  rides: RideListing[],
  users: DemoUser[],
  filters: SearchFilters
): RideMatchResult[] {
  const userMap = new Map(users.map((u) => [u.id, u]));
  const originLoc = filters.originId ? getLocationById(filters.originId) : undefined;
  const destLoc = filters.destinationId
    ? getLocationById(filters.destinationId)
    : undefined;
  const prefMins = parseTimeToMinutes(filters.preferredTime);

  const results: RideMatchResult[] = [];

  for (const ride of rides) {
    // Only show bookable/visible rides in search (active or full; exclude cancelled/completed)
    if (ride.status === "cancelled" || ride.status === "completed") continue;

    const driver = userMap.get(ride.driverId);
    if (!driver || driver.status === "suspended") continue;

    // Hard filters
    if (filters.date && ride.date !== filters.date) continue;
    if (ride.farePerSeat > filters.maxFare) continue;
    if (ride.availableSeats < filters.minSeats) continue;
    if (filters.verifiedOnly && !driver.verified) continue;
    if (filters.acOnly && !ride.acAvailable) continue;
    if (filters.womenFriendlyOnly && !ride.womenFriendly) continue;

    const rideMins = parseTimeToMinutes(ride.departureTime) ?? 480;
    if (filters.timeWindow !== "all") {
      if (filters.timeWindow === "morning" && (rideMins < 300 || rideMins >= 660)) continue;
      if (filters.timeWindow === "midday" && (rideMins < 660 || rideMins >= 840)) continue;
      if (filters.timeWindow === "afternoon" && (rideMins < 840 || rideMins >= 1020)) continue;
      if (filters.timeWindow === "evening" && rideMins < 1020) continue;
    }

    // Route & compatibility scoring
    let score = 40;
    const reasons: string[] = [];

    const rideOrigLoc = getLocationById(ride.originId);
    const rideDestLoc = getLocationById(ride.destinationId);

    // Origin compatibility
    if (originLoc) {
      if (ride.originId === originLoc.id) {
        score += 24;
        reasons.push("Exact pickup match");
      } else if (rideOrigLoc?.zone === originLoc.zone) {
        score += 12;
        reasons.push(`Nearby pickup zone (${rideOrigLoc.shortName})`);
      } else if (
        ride.stops.some((s) =>
          s.toLowerCase().includes(originLoc.shortName.toLowerCase().split(" ")[0])
        )
      ) {
        score += 10;
        reasons.push("Passes near your pickup");
      } else if (rideOrigLoc?.city === originLoc.city) {
        score += 4;
      } else {
        if (destLoc) score -= 22;
        else score -= 12;
      }
    }

    // Destination compatibility
    if (destLoc) {
      if (ride.destinationId === destLoc.id) {
        score += 24;
        reasons.push("Exact destination match");
      } else if (rideDestLoc?.zone === destLoc.zone) {
        score += 12;
        reasons.push(`Nearby drop zone (${rideDestLoc.shortName})`);
      } else if (
        ride.stops.some((s) =>
          s.toLowerCase().includes(destLoc.shortName.toLowerCase().split(" ")[0])
        )
      ) {
        score += 10;
        reasons.push("Passes near your destination");
      } else if (rideDestLoc?.city === destLoc.city) {
        score += 4;
      } else {
        if (originLoc) score -= 22;
        else score -= 12;
      }
    }

    // Drop completely irrelevant rides when origin/dest explicitly chosen
    if ((originLoc || destLoc) && score < 38) continue;

    // Departure time compatibility
    let timeDiffMinutes: number | null = null;
    if (prefMins !== null) {
      timeDiffMinutes = Math.abs(rideMins - prefMins);
      if (timeDiffMinutes <= 15) {
        score += 8;
        reasons.push("Right on your time");
      } else if (timeDiffMinutes <= 45) {
        score += 5;
        reasons.push(`Within ${timeDiffMinutes} min of target`);
      } else if (timeDiffMinutes <= 90) {
        score += 2;
      } else {
        score -= 10;
      }
    }

    // Trust & Seat availability
    if (driver.verified) {
      score += 2;
      if (reasons.length < 3) reasons.push("Verified driver");
    }
    if (ride.availableSeats >= Math.max(1, filters.minSeats)) {
      score += 1;
    }

    const clamped = Math.max(40, Math.min(99, score));
    if (reasons.length === 0) {
      reasons.push(`${ride.corridor} corridor`);
      if (driver.rating >= 4.8) reasons.push(`Top rated (${driver.rating})`);
    }

    results.push({
      ride,
      score: clamped,
      reasons: reasons.slice(0, 3),
      timeDiffMinutes,
    });
  }

  // Sort results
  results.sort((a, b) => {
    switch (filters.sortBy) {
      case "fare_asc":
        return a.ride.farePerSeat - b.ride.farePerSeat;
      case "time_asc":
        return (
          (parseTimeToMinutes(a.ride.departureTime) ?? 0) -
          (parseTimeToMinutes(b.ride.departureTime) ?? 0)
        );
      case "seats_desc":
        return b.ride.availableSeats - a.ride.availableSeats;
      case "rating_desc": {
        const da = userMap.get(a.ride.driverId)?.rating ?? 0;
        const db = userMap.get(b.ride.driverId)?.rating ?? 0;
        return db - da;
      }
      case "match":
      default:
        return b.score - a.score;
    }
  });

  return results;
}
