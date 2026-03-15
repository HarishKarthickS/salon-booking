import { isValidIndianMobile, normalizePhone } from "./phone";
import { conflictsWithBookings, hoursForDate, slotFitsHours } from "./slots";
import { ymdInIst } from "./clock";
import type { Booking, BookingDraft, Service, Stylist } from "./types";

export type DraftError =
  | "missing-service"
  | "missing-stylist"
  | "stylist-cannot-do-service"
  | "slot-taken"
  | "outside-hours"
  | "in-the-past"
  | "invalid-name"
  | "invalid-phone";

export function stylistOffersService(stylist: Stylist, serviceId: string): boolean {
  return stylist.serviceIds.includes(serviceId);
}

export function validateDraft(
  draft: BookingDraft,
  catalog: { services: Service[]; stylists: Stylist[]; bookings: Booking[] },
  nowMs: number = Date.now(),
): DraftError | null {
  const service = catalog.services.find((item) => item.id === draft.serviceId);
  if (!service) {
    return "missing-service";
  }
  const stylist = catalog.stylists.find((item) => item.id === draft.stylistId);
  if (!stylist) {
    return "missing-stylist";
  }
  if (!stylistOffersService(stylist, service.id)) {
    return "stylist-cannot-do-service";
  }
  if (draft.customerName.trim().length < 2) {
    return "invalid-name";
  }
  if (!isValidIndianMobile(draft.customerPhone)) {
    return "invalid-phone";
  }
  if (draft.startMs < nowMs) {
    return "in-the-past";
  }
  const ymd = ymdInIst(draft.startMs);
  if (!slotFitsHours(draft.startMs, service.durationMinutes, hoursForDate(stylist, ymd), ymd)) {
    return "outside-hours";
  }
  if (
    conflictsWithBookings(
      draft.startMs,
      service.durationMinutes,
      catalog.bookings,
      stylist.id,
    )
  ) {
    return "slot-taken";
  }
  return null;
}

export function draftErrorMessage(error: DraftError): string {
  switch (error) {
    case "missing-service":
      return "Pick a service before holding a chair.";
    case "missing-stylist":
      return "Choose a stylist for this visit.";
    case "stylist-cannot-do-service":
      return "That stylist does not offer this service.";
    case "slot-taken":
      return "That time was just taken. Pick another slot.";
    case "outside-hours":
      return "That time falls outside the stylist’s working hours.";
    case "in-the-past":
      return "That slot has already passed.";
    case "invalid-name":
      return "Enter the guest’s name (at least two characters).";
    case "invalid-phone":
      return "Enter a 10-digit Indian mobile number.";
  }
}

export function normalizeDraft(draft: BookingDraft): BookingDraft {
  return {
    ...draft,
    customerName: draft.customerName.trim(),
    customerPhone: normalizePhone(draft.customerPhone),
  };
}
