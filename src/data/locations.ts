export interface TwinCityLocation {
  id: string;
  name: string;
  shortName: string;
  city: "Islamabad" | "Rawalpindi";
  zone:
    | "margalla_north"
    | "central_isb"
    | "west_isb"
    | "university_belt"
    | "expressway"
    | "pindi_central"
    | "pindi_south";
  x: number; // SVG map coordinate 0..800
  y: number; // SVG map coordinate 0..500
  popular?: boolean;
  landmark: string;
}

export const TWIN_CITY_LOCATIONS: TwinCityLocation[] = [
  // Islamabad North / Central
  {
    id: "f6",
    name: "F-6 Markaz (Super Market)",
    shortName: "F-6 Markaz",
    city: "Islamabad",
    zone: "margalla_north",
    x: 430,
    y: 108,
    landmark: "Super Market Parking",
  },
  {
    id: "f7",
    name: "F-7 Markaz (Jinnah Super)",
    shortName: "F-7 Jinnah Super",
    city: "Islamabad",
    zone: "margalla_north",
    x: 372,
    y: 112,
    popular: true,
    landmark: "Gol Market Side",
  },
  {
    id: "f8",
    name: "F-8 Markaz",
    shortName: "F-8 Markaz",
    city: "Islamabad",
    zone: "margalla_north",
    x: 318,
    y: 122,
    popular: true,
    landmark: "Katchery Signal",
  },
  {
    id: "f10",
    name: "F-10 Markaz",
    shortName: "F-10 Markaz",
    city: "Islamabad",
    zone: "west_isb",
    x: 245,
    y: 132,
    popular: true,
    landmark: "Main Roundabout",
  },
  {
    id: "f11",
    name: "F-11 Markaz",
    shortName: "F-11 Markaz",
    city: "Islamabad",
    zone: "west_isb",
    x: 186,
    y: 138,
    landmark: "Select One Plaza",
  },
  {
    id: "e11",
    name: "E-11 Sector",
    shortName: "E-11",
    city: "Islamabad",
    zone: "west_isb",
    x: 192,
    y: 94,
    landmark: "E-11/2 Markaz Gate",
  },
  {
    id: "blue-area",
    name: "Blue Area (Jinnah Avenue)",
    shortName: "Blue Area",
    city: "Islamabad",
    zone: "central_isb",
    x: 412,
    y: 145,
    popular: true,
    landmark: "Centaurus / Stock Exchange",
  },
  {
    id: "g6",
    name: "G-6 Aabpara Market",
    shortName: "G-6 Aabpara",
    city: "Islamabad",
    zone: "central_isb",
    x: 472,
    y: 152,
    landmark: "Melody Food Park Turn",
  },
  {
    id: "g9",
    name: "G-9 Markaz (Karachi Company)",
    shortName: "G-9 Markaz",
    city: "Islamabad",
    zone: "central_isb",
    x: 312,
    y: 176,
    popular: true,
    landmark: "PIMS / Metro Station",
  },
  {
    id: "g11",
    name: "G-11 Markaz",
    shortName: "G-11 Markaz",
    city: "Islamabad",
    zone: "west_isb",
    x: 192,
    y: 192,
    landmark: "Main Double Road",
  },
  {
    id: "i8",
    name: "I-8 Markaz",
    shortName: "I-8 Markaz",
    city: "Islamabad",
    zone: "expressway",
    x: 425,
    y: 235,
    popular: true,
    landmark: "Habibi Restaurant Plaza",
  },
  {
    id: "i9",
    name: "I-9 Industrial Area",
    shortName: "I-9 Industrial",
    city: "Islamabad",
    zone: "expressway",
    x: 368,
    y: 245,
    landmark: "Dry Port Chowk",
  },
  // University Belt
  {
    id: "nust",
    name: "NUST University (H-12)",
    shortName: "NUST H-12",
    city: "Islamabad",
    zone: "university_belt",
    x: 205,
    y: 256,
    popular: true,
    landmark: "Gate 1 / Gate 2 Srinagar Hwy",
  },
  {
    id: "fast",
    name: "FAST-NUCES (H-11)",
    shortName: "FAST H-11",
    city: "Islamabad",
    zone: "university_belt",
    x: 256,
    y: 248,
    popular: true,
    landmark: "Main Campus Gate",
  },
  {
    id: "comsats",
    name: "COMSATS University (Park Road)",
    shortName: "COMSATS Park Rd",
    city: "Islamabad",
    zone: "university_belt",
    x: 615,
    y: 185,
    popular: true,
    landmark: "Park Road Main Gate",
  },
  {
    id: "qau",
    name: "Quaid-i-Azam University (QAU)",
    shortName: "QAU Campus",
    city: "Islamabad",
    zone: "margalla_north",
    x: 565,
    y: 86,
    landmark: "QAU Stop / Shuttle Point",
  },
  // Rawalpindi Hubs & Expressway
  {
    id: "faizabad",
    name: "Faizabad Interchange",
    shortName: "Faizabad",
    city: "Rawalpindi",
    zone: "expressway",
    x: 472,
    y: 262,
    popular: true,
    landmark: "Metro Station Interchange",
  },
  {
    id: "commercial-market",
    name: "Commercial Market (Satellite Town)",
    shortName: "Commercial Mkt",
    city: "Rawalpindi",
    zone: "pindi_central",
    x: 416,
    y: 318,
    popular: true,
    landmark: "4th Road Chowk",
  },
  {
    id: "sixth-road",
    name: "Sixth Road Flyover",
    shortName: "Sixth Road",
    city: "Rawalpindi",
    zone: "pindi_central",
    x: 452,
    y: 294,
    landmark: "6th Road Metro Stop",
  },
  {
    id: "saddar",
    name: "Saddar (Rawalpindi)",
    shortName: "Saddar",
    city: "Rawalpindi",
    zone: "pindi_central",
    x: 342,
    y: 374,
    popular: true,
    landmark: "Kashmir Road / GPO",
  },
  {
    id: "chaklala",
    name: "Chaklala Scheme III",
    shortName: "Chaklala Sch III",
    city: "Rawalpindi",
    zone: "expressway",
    x: 518,
    y: 348,
    landmark: "Commercial Roundabout",
  },
  {
    id: "bahria-4",
    name: "Bahria Town Phase 4",
    shortName: "Bahria Ph 4",
    city: "Rawalpindi",
    zone: "pindi_south",
    x: 622,
    y: 412,
    popular: true,
    landmark: "Civic Center Fountain",
  },
  {
    id: "bahria-7",
    name: "Bahria Town Phase 7",
    shortName: "Bahria Ph 7",
    city: "Rawalpindi",
    zone: "pindi_south",
    x: 582,
    y: 444,
    popular: true,
    landmark: "Clock Tower / Bahria Food St",
  },
  {
    id: "dha-2",
    name: "DHA Phase 2",
    shortName: "DHA Phase 2",
    city: "Islamabad",
    zone: "pindi_south",
    x: 695,
    y: 404,
    popular: true,
    landmark: "Giga Mall Gate 1",
  },
];

export function getLocationById(id: string): TwinCityLocation | undefined {
  return TWIN_CITY_LOCATIONS.find((l) => l.id === id);
}

export interface RouteMetrics {
  distanceKm: number;
  durationMin: number;
  corridor: string;
  stops: string[];
  recommendedFare: number;
  soloEstimate: number;
}

export function calculateRouteMetrics(
  originId: string,
  destinationId: string
): RouteMetrics {
  const origin = getLocationById(originId);
  const dest = getLocationById(destinationId);

  if (!origin || !dest || origin.id === dest.id) {
    return {
      distanceKm: 12,
      durationMin: 25,
      corridor: "Srinagar Highway",
      stops: ["Zero Point", "I-8 Interchange"],
      recommendedFare: 220,
      soloEstimate: 780,
    };
  }

  // Known Twin Cities realistic corridor overrides
  const pair = [origin.id, dest.id].sort().join(":");
  const known: Record<
    string,
    { distanceKm: number; durationMin: number; corridor: string; stops: string[] }
  > = {
    "bahria-7:blue-area": {
      distanceKm: 28,
      durationMin: 42,
      corridor: "Islamabad Expressway",
      stops: ["Gulberg Greens", "Koral Chowk", "Faizabad", "Zero Point"],
    },
    "blue-area:dha-2": {
      distanceKm: 26,
      durationMin: 38,
      corridor: "Islamabad Expressway",
      stops: ["PWD Interchange", "Koral Chowk", "Faizabad", "Zero Point"],
    },
    "nust:saddar": {
      distanceKm: 17,
      durationMin: 30,
      corridor: "IJP Road / Srinagar Hwy",
      stops: ["Peshawar Mor", "Golra Mor", "26 No. Chungi"],
    },
    "comsats:f10": {
      distanceKm: 21,
      durationMin: 32,
      corridor: "Srinagar Hwy & Park Road",
      stops: ["F-8 Markaz", "Zero Point", "Rawal Dam Chowk"],
    },
    "commercial-market:i9": {
      distanceKm: 10,
      durationMin: 22,
      corridor: "Murree Rd & IJP Road",
      stops: ["Sixth Road", "Faizabad", "I-8 Markaz"],
    },
    "fast:g11": {
      distanceKm: 7,
      durationMin: 16,
      corridor: "Srinagar Highway",
      stops: ["G-10 Signal", "NUST Link Road"],
    },
    "bahria-4:f8": {
      distanceKm: 27,
      durationMin: 44,
      corridor: "Islamabad Expressway",
      stops: ["Koral Chowk", "Faizabad", "Zero Point", "F-8 Interchange"],
    },
    "blue-area:saddar": {
      distanceKm: 18,
      durationMin: 34,
      corridor: "Murree Road / Metro Corridor",
      stops: ["Zero Point", "Faizabad", "6th Road", "Mareer Chowk"],
    },
    "faizabad:qau": {
      distanceKm: 14,
      durationMin: 24,
      corridor: "Islamabad Hwy & 3rd Ave",
      stops: ["Zero Point", "G-6 Aabpara", "Bari Imam Turn"],
    },
    "chaklala:f7": {
      distanceKm: 19,
      durationMin: 33,
      corridor: "Islamabad Expressway",
      stops: ["Koral", "Faizabad", "Blue Area"],
    },
    "commercial-market:nust": {
      distanceKm: 15,
      durationMin: 27,
      corridor: "IJP Road",
      stops: ["Faizabad", "I-9 Chowk", "Katarian"],
    },
    "blue-area:e11": {
      distanceKm: 11,
      durationMin: 20,
      corridor: "Margalla Road",
      stops: ["F-10", "F-8", "F-7 Jinnah Super"],
    },
  };

  if (known[pair]) {
    const k = known[pair];
    const solo = Math.round((150 + k.distanceKm * 48) / 10) * 10;
    const fare = Math.round(Math.max(120, Math.min(480, solo * 0.28)) / 10) * 10;
    return { ...k, soloEstimate: solo, recommendedFare: fare };
  }

  // Fallback geometric distance in SVG coordinate units scaled realistically to km
  const dx = dest.x - origin.x;
  const dy = dest.y - origin.y;
  const pxDist = Math.sqrt(dx * dx + dy * dy);
  const distanceKm = Math.max(4, Math.min(38, Math.round(pxDist * 0.088)));
  const durationMin = Math.round(distanceKm * 1.65 + 6);

  // Corridor heuristic
  let corridor = "Srinagar Highway";
  let stops = ["Zero Point", "F-8 Interchange"];
  if (
    origin.zone === "pindi_south" ||
    dest.zone === "pindi_south" ||
    (origin.city !== dest.city && origin.zone === "expressway")
  ) {
    corridor = "Islamabad Expressway";
    stops = ["Koral Chowk", "Faizabad", "Zero Point"];
  } else if (
    (origin.zone === "pindi_central" || dest.zone === "pindi_central") &&
    origin.city !== dest.city
  ) {
    corridor = "Murree Road / IJP Corridor";
    stops = ["Sixth Road", "Faizabad", "Zero Point"];
  } else if (origin.id === "comsats" || dest.id === "comsats") {
    corridor = "Park Road & Srinagar Hwy";
    stops = ["Chak Shahzad", "Rawal Dam Chowk", "Zero Point"];
  } else if (origin.zone === "pindi_central" && dest.zone === "pindi_central") {
    corridor = "Murree Road";
    stops = ["Chandni Chowk", "Rehmanabad"];
  }

  const soloEstimate = Math.round((150 + distanceKm * 46) / 10) * 10;
  const recommendedFare =
    Math.round(Math.max(100, Math.min(500, soloEstimate * 0.27)) / 10) * 10;

  return {
    distanceKm,
    durationMin,
    corridor,
    stops,
    recommendedFare,
    soloEstimate,
  };
}

export const POPULAR_CORRIDORS = [
  {
    fromId: "bahria-7",
    toId: "blue-area",
    label: "Bahria Town → Blue Area",
    tag: "Office Rush",
    avgFare: 350,
    dailyRides: 14,
  },
  {
    fromId: "saddar",
    toId: "nust",
    label: "Saddar → NUST H-12",
    tag: "University Express",
    avgFare: 250,
    dailyRides: 19,
  },
  {
    fromId: "dha-2",
    toId: "blue-area",
    label: "DHA Phase 2 → Blue Area",
    tag: "Expressway",
    avgFare: 320,
    dailyRides: 11,
  },
  {
    fromId: "f10",
    toId: "comsats",
    label: "F-10 → COMSATS Park Rd",
    tag: "Campus Loop",
    avgFare: 280,
    dailyRides: 9,
  },
  {
    fromId: "f8",
    toId: "bahria-4",
    label: "F-8 → Bahria Phase 4",
    tag: "Evening Return",
    avgFare: 340,
    dailyRides: 12,
  },
  {
    fromId: "commercial-market",
    toId: "i9",
    label: "Commercial Mkt → I-9",
    tag: "Budget Commute",
    avgFare: 170,
    dailyRides: 8,
  },
];
