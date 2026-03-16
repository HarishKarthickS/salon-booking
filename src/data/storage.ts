import { seedBookings } from "./seed";
import type { Booking } from "@/domain/types";

export const STORAGE_KEY = "atelier-mira.bookings.v1";

export type PersistedState = {
  version: 1;
  bookings: Booking[];
};

export type StorageResult =
  | { ok: true; bookings: Booking[]; fromSeed: boolean }
  | { ok: false; error: string; bookings: Booking[] };

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadBookings(): StorageResult {
  const fallback = seedBookings();
  if (!canUseStorage()) {
    return { ok: true, bookings: fallback, fromSeed: true };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ version: 1, bookings: fallback } satisfies PersistedState),
      );
      return { ok: true, bookings: fallback, fromSeed: true };
    }
    const parsed = JSON.parse(raw) as PersistedState;
    if (parsed.version !== 1 || !Array.isArray(parsed.bookings)) {
      return { ok: false, error: "Saved visits look corrupted. Showing the seeded week.", bookings: fallback };
    }
    return { ok: true, bookings: parsed.bookings, fromSeed: false };
  } catch {
    return {
      ok: false,
      error: "Could not read saved visits from this browser.",
      bookings: fallback,
    };
  }
}

export function saveBookings(bookings: Booking[]): { ok: true } | { ok: false; error: string } {
  if (!canUseStorage()) {
    return { ok: false, error: "localStorage is not available in this browser." };
  }
  try {
    const payload: PersistedState = { version: 1, bookings };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not save visits. Storage may be full or blocked." };
  }
}

export function resetBookings(): StorageResult {
  const bookings = seedBookings();
  const saved = saveBookings(bookings);
  if (!saved.ok) {
    return { ok: false, error: saved.error, bookings };
  }
  return { ok: true, bookings, fromSeed: true };
}
