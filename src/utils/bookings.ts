import { MEMBERSHIP_PLANS } from "../constants/studioData";
import type {
  BookingInput,
  BookingRecord,
  BookingStatus,
} from "../types";

const STORAGE_KEY = "ironpulse_bookings_local_v2";

function getSeedBookings(): BookingRecord[] {
  const today = new Date();
  const plusDays = (days: number) =>
    new Date(today.getTime() + days * 86400000).toISOString().slice(0, 10);

  return [
    {
      id: "IP-1042",
      customerName: "Marcus Vance",
      phone: "+1 (555) 892-3410",
      email: "marcus.vance@example.com",
      plan: "Pro Athlete ($69/mo)",
      date: plusDays(1),
      notes: "Body recomposition & morning hypertrophy split",
      status: "Pending",
      createdAt: new Date(today.getTime() - 3600000 * 3).toISOString(),
      source: "seed",
    },
    {
      id: "IP-1041",
      customerName: "Elena Rostova",
      phone: "+1 (555) 441-7822",
      email: "elena.r@example.com",
      plan: "Elite VIP ($119/mo)",
      date: plusDays(0),
      notes: "1-on-1 strength conditioning + Cryotherapy recovery",
      status: "Confirmed",
      createdAt: new Date(today.getTime() - 3600000 * 18).toISOString(),
      source: "seed",
    },
    {
      id: "IP-1039",
      customerName: "Devon Brooks",
      phone: "+1 (555) 319-5504",
      email: "devon.brooks@example.com",
      plan: "Starter Plan ($39/mo)",
      date: plusDays(-2),
      notes: "Late-night 24/7 floor access & AI macro tracking",
      status: "Completed",
      createdAt: new Date(today.getTime() - 86400000 * 2).toISOString(),
      source: "seed",
    },
  ];
}

export function loadLocalBookings(): BookingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = getSeedBookings();
      saveLocalBookings(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = getSeedBookings();
      saveLocalBookings(seeded);
      return seeded;
    }
    return parsed;
  } catch {
    return getSeedBookings();
  }
}

export function saveLocalBookings(bookings: BookingRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetSeedBookings(): BookingRecord[] {
  const seeded = getSeedBookings();
  saveLocalBookings(seeded);
  return seeded;
}

export function getPlanMonthlyPrice(planString: string): number {
  const normalized = planString.toLowerCase();
  if (normalized.includes("elite") || normalized.includes("119")) return 119;
  if (normalized.includes("pro") || normalized.includes("69")) return 69;
  if (normalized.includes("starter") || normalized.includes("39")) return 39;

  const matched = MEMBERSHIP_PLANS.find(
    (p) =>
      normalized.includes(p.name.toLowerCase()) ||
      normalized.includes(p.label.toLowerCase())
  );
  return matched ? matched.price : 69;
}

export function normalizePlanLabel(rawPlan: string): string {
  const lower = (rawPlan || "").toLowerCase();
  if (lower.includes("elite") || lower.includes("119")) {
    return "Elite VIP ($119/mo)";
  }
  if (lower.includes("starter") || lower.includes("39")) {
    return "Starter Plan ($39/mo)";
  }
  return "Pro Athlete ($69/mo)";
}

export function createLocalBooking(
  input: BookingInput,
  source: "app" | "aria" = "app"
): BookingRecord {
  const cleanPayload: BookingInput = {
    customerName: input.customerName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    plan: normalizePlanLabel(input.plan),
    date: input.date.trim() || new Date().toISOString().slice(0, 10),
    notes: input.notes.trim(),
  };

  const newRecord: BookingRecord = {
    ...cleanPayload,
    id: `IP-${Date.now().toString(36).toUpperCase().slice(-4)}`,
    status: "Pending",
    createdAt: new Date().toISOString(),
    source,
  };

  const existing = loadLocalBookings();
  const updated = [newRecord, ...existing];
  saveLocalBookings(updated);
  return newRecord;
}

export function updateBookingStatusLocal(
  id: string,
  nextStatus: BookingStatus
): BookingRecord[] {
  const bookings = loadLocalBookings();
  const updated = bookings.map((b) =>
    b.id === id ? { ...b, status: nextStatus } : b
  );
  saveLocalBookings(updated);
  return updated;
}
