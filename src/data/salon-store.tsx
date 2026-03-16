"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { draftErrorMessage, normalizeDraft, validateDraft } from "@/domain/booking";
import { ymdInIst } from "@/domain/clock";
import { availableSlots } from "@/domain/slots";
import type { Booking, BookingDraft, Service, Stylist } from "@/domain/types";
import { SERVICES, STYLISTS } from "./seed";
import { loadBookings, resetBookings, saveBookings } from "./storage";

type SalonState = {
  hydrated: boolean;
  services: Service[];
  stylists: Stylist[];
  bookings: Booking[];
  storageError: string | null;
  confirmBooking: (draft: BookingDraft) => { ok: true; booking: Booking } | { ok: false; error: string };
  cancelBooking: (id: string) => { ok: true } | { ok: false; error: string };
  restoreSeed: () => void;
  slotsFor: (stylistId: string, ymd: string, durationMinutes: number) => ReturnType<typeof availableSlots>;
};

const SalonContext = createContext<SalonState | null>(null);

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `bk-${Date.now()}`;
}

export function SalonProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadBookings();
    setBookings(loaded.bookings);
    setStorageError(loaded.ok ? null : loaded.error);
    setHydrated(true);
  }, []);

  const persist = useCallback((next: Booking[]) => {
    const saved = saveBookings(next);
    if (!saved.ok) {
      setStorageError(saved.error);
      return false;
    }
    setStorageError(null);
    setBookings(next);
    return true;
  }, []);

  const confirmBooking = useCallback(
    (draft: BookingDraft) => {
      const normalized = normalizeDraft(draft);
      const service = SERVICES.find((item) => item.id === normalized.serviceId);
      const error = validateDraft(normalized, {
        services: SERVICES,
        stylists: STYLISTS,
        bookings,
      });
      if (error || !service) {
        return { ok: false as const, error: draftErrorMessage(error ?? "missing-service") };
      }
      const booking: Booking = {
        id: newId(),
        serviceId: normalized.serviceId,
        stylistId: normalized.stylistId,
        startMs: normalized.startMs,
        durationMinutes: service.durationMinutes,
        customerName: normalized.customerName,
        customerPhone: normalized.customerPhone,
        status: "confirmed",
        createdMs: Date.now(),
      };
      const ok = persist([...bookings, booking]);
      if (!ok) {
        return { ok: false as const, error: storageError ?? "Could not save the visit." };
      }
      return { ok: true as const, booking };
    },
    [bookings, persist, storageError],
  );

  const cancelBooking = useCallback(
    (id: string) => {
      const current = bookings.find((item) => item.id === id);
      if (!current) {
        return { ok: false as const, error: "That visit is no longer on the book." };
      }
      if (current.status === "cancelled") {
        return { ok: false as const, error: "This visit is already cancelled." };
      }
      if (current.startMs < Date.now()) {
        return { ok: false as const, error: "Past visits cannot be cancelled." };
      }
      const next = bookings.map((item) =>
        item.id === id ? { ...item, status: "cancelled" as const } : item,
      );
      const ok = persist(next);
      if (!ok) {
        return { ok: false as const, error: storageError ?? "Could not update the visit." };
      }
      return { ok: true as const };
    },
    [bookings, persist, storageError],
  );

  const restoreSeed = useCallback(() => {
    const result = resetBookings();
    setBookings(result.bookings);
    setStorageError(result.ok ? null : result.error);
  }, []);

  const slotsFor = useCallback(
    (stylistId: string, ymd: string, durationMinutes: number) => {
      const stylist = STYLISTS.find((item) => item.id === stylistId);
      if (!stylist) {
        return [];
      }
      return availableSlots({
        stylist,
        ymd,
        durationMinutes,
        bookings,
      });
    },
    [bookings],
  );

  const value = useMemo<SalonState>(
    () => ({
      hydrated,
      services: SERVICES,
      stylists: STYLISTS,
      bookings,
      storageError,
      confirmBooking,
      cancelBooking,
      restoreSeed,
      slotsFor,
    }),
    [hydrated, bookings, storageError, confirmBooking, cancelBooking, restoreSeed, slotsFor],
  );

  return <SalonContext.Provider value={value}>{children}</SalonContext.Provider>;
}

export function useSalon(): SalonState {
  const ctx = useContext(SalonContext);
  if (!ctx) {
    throw new Error("useSalon must run inside SalonProvider");
  }
  return ctx;
}

export function upcomingBookings(bookings: Booking[], nowMs = Date.now()): Booking[] {
  return bookings
    .filter((item) => item.status === "confirmed" && item.startMs >= nowMs)
    .sort((a, b) => a.startMs - b.startMs);
}

export function bookingsOnDay(bookings: Booking[], ymd: string): Booking[] {
  return bookings
    .filter((item) => item.status === "confirmed" && ymdInIst(item.startMs) === ymd)
    .sort((a, b) => a.startMs - b.startMs);
}
