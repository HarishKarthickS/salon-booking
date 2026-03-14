import { formatSlotLabel, startOfIstDay, weekdayInIst } from "./clock";
import type { Booking, DayHours, Stylist, TimeSlot } from "./types";

const SLOT_STEP_MINUTES = 15;

export function rangesOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function bookingEndMs(startMs: number, durationMinutes: number): number {
  return startMs + durationMinutes * 60 * 1000;
}

export function hoursForDate(stylist: Stylist, ymd: string): DayHours {
  return stylist.hours[weekdayInIst(ymd)];
}

export function slotFitsHours(
  startMs: number,
  durationMinutes: number,
  hours: DayHours,
  ymd: string,
): boolean {
  if (!hours) {
    return false;
  }
  const dayStart = startOfIstDay(ymd);
  const openMs = dayStart + hours.openMinutes * 60 * 1000;
  const closeMs = dayStart + hours.closeMinutes * 60 * 1000;
  const endMs = bookingEndMs(startMs, durationMinutes);
  return startMs >= openMs && endMs <= closeMs;
}

export function conflictsWithBookings(
  startMs: number,
  durationMinutes: number,
  bookings: Booking[],
  stylistId: string,
  ignoreBookingId?: string,
): boolean {
  const endMs = bookingEndMs(startMs, durationMinutes);
  return bookings.some((booking) => {
    if (booking.status !== "confirmed") {
      return false;
    }
    if (booking.stylistId !== stylistId) {
      return false;
    }
    if (ignoreBookingId && booking.id === ignoreBookingId) {
      return false;
    }
    return rangesOverlap(
      startMs,
      endMs,
      booking.startMs,
      bookingEndMs(booking.startMs, booking.durationMinutes),
    );
  });
}

export function availableSlots(options: {
  stylist: Stylist;
  ymd: string;
  durationMinutes: number;
  bookings: Booking[];
  nowMs?: number;
  ignoreBookingId?: string;
}): TimeSlot[] {
  const { stylist, ymd, durationMinutes, bookings, ignoreBookingId } = options;
  const nowMs = options.nowMs ?? Date.now();
  const hours = hoursForDate(stylist, ymd);
  if (!hours) {
    return [];
  }

  const dayStart = startOfIstDay(ymd);
  const openMs = dayStart + hours.openMinutes * 60 * 1000;
  const closeMs = dayStart + hours.closeMinutes * 60 * 1000;
  const durationMs = durationMinutes * 60 * 1000;
  const stepMs = SLOT_STEP_MINUTES * 60 * 1000;
  const slots: TimeSlot[] = [];

  for (let startMs = openMs; startMs + durationMs <= closeMs; startMs += stepMs) {
    if (startMs < nowMs) {
      continue;
    }
    if (
      conflictsWithBookings(
        startMs,
        durationMinutes,
        bookings,
        stylist.id,
        ignoreBookingId,
      )
    ) {
      continue;
    }
    slots.push({
      startMs,
      endMs: startMs + durationMs,
      label: formatSlotLabel(startMs),
    });
  }

  return slots;
}
