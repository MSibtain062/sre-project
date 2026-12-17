export type UserRole = "passenger" | "driver" | "admin";

export interface VehicleInfo {
  makeModel: string;
  year: number;
  color: string;
  plateNumber: string;
  seatsCapacity: number;
  hasAC: boolean;
  photo: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  password: string; // Demo only — frontend state
  phone: string;
  role: UserRole;
  avatar: string;
  affiliation: string; // University or Office name
  area: string;
  bio: string;
  emergencyContact?: string;
  preferredTime?: string;
  verified: boolean;
  status: "active" | "suspended";
  rating: number;
  totalTrips: number;
  memberSince: string;
  vehicle?: VehicleInfo;
}

export type RideStatus = "active" | "full" | "completed" | "cancelled";

export interface RideListing {
  id: string;
  driverId: string;
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  pickupSpot: string;
  dropoffSpot: string;
  corridor: string;
  stops: string[];
  distanceKm: number;
  durationMin: number;
  date: string; // YYYY-MM-DD
  departureTime: string; // HH:MM (24h)
  totalSeats: number;
  availableSeats: number;
  farePerSeat: number; // PKR
  soloEstimate: number; // PKR
  status: RideStatus;
  acAvailable: boolean;
  womenFriendly: boolean;
  luggageAllowed: boolean;
  instantNote?: string;
  notes: string;
  vehiclePhoto: string;
  createdAt: string;
}

export type BookingStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "completed";

export interface BookingRecord {
  id: string;
  rideId: string;
  passengerId: string;
  driverId: string;
  seatsRequested: number;
  totalFare: number;
  pickupNote: string;
  status: BookingStatus;
  decisionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationCategory =
  | "booking"
  | "ride_update"
  | "system"
  | "complaint";

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: NotificationCategory;
  read: boolean;
  link?: string;
  createdAt: string;
}

export type ComplaintStatus = "open" | "investigating" | "resolved";
export type ComplaintCategory =
  | "Driver Behavior"
  | "Passenger No-Show"
  | "Fare Dispute"
  | "Vehicle / Safety"
  | "Route Deviation"
  | "Other";

export interface ComplaintRecord {
  id: string;
  reporterId: string;
  reportedRideId?: string;
  reportedUserId?: string;
  category: ComplaintCategory;
  subject: string;
  description: string;
  status: ComplaintStatus;
  resolutionNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SearchFilters {
  originId: string;
  destinationId: string;
  date: string;
  preferredTime: string; // HH:MM or ""
  minSeats: number;
  timeWindow: "all" | "morning" | "midday" | "afternoon" | "evening";
  maxFare: number;
  verifiedOnly: boolean;
  acOnly: boolean;
  womenFriendlyOnly: boolean;
  sortBy: "match" | "fare_asc" | "time_asc" | "seats_desc" | "rating_desc";
}

export interface RideMatchResult {
  ride: RideListing;
  score: number;
  reasons: string[];
  timeDiffMinutes: number | null;
}

export interface RideMateStoreState {
  version: number;
  currentUserId: string | null;
  users: DemoUser[];
  rides: RideListing[];
  bookings: BookingRecord[];
  notifications: NotificationItem[];
  complaints: ComplaintRecord[];
}
