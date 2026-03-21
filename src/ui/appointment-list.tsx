"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { bookingsOnDay, upcomingBookings, useSalon } from "@/data/salon-store";
import { formatLongDate, formatPriceInr, formatSlotLabel, ymdInIst } from "@/domain/clock";
import { formatPhoneDisplay } from "@/domain/phone";
import { bookingEndMs } from "@/domain/slots";
import { EmptyState, ErrorBanner, LoadingBlock } from "./empty-state";

export function AppointmentList() {
  const params = useSearchParams();
  const confirmedId = params.get("confirmed");
  const { bookings, services, stylists, cancelBooking, hydrated, storageError } = useSalon();
  const [actionError, setActionError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"upcoming" | "today" | "cancelled">("upcoming");

  const confirmed = bookings.find((item) => item.id === confirmedId);

  const rows = useMemo(() => {
    if (filter === "today") {
      return bookingsOnDay(bookings, ymdInIst());
    }
    if (filter === "cancelled") {
      return bookings
        .filter((item) => item.status === "cancelled")
        .sort((a, b) => b.startMs - a.startMs);
    }
    return upcomingBookings(bookings);
  }, [bookings, filter]);

  if (!hydrated) {
    return <LoadingBlock label="Loading visits…" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.28em] text-black/40">Guest book</p>
        <h1 className="mt-1 font-[family-name:var(--font-sora)] text-3xl font-semibold">My visits</h1>
      </div>

      {storageError ? <ErrorBanner message={storageError} /> : null}
      {actionError ? <ErrorBanner message={actionError} /> : null}

      {confirmed && confirmed.status === "confirmed" ? (
        <div className="border border-[var(--accent)] bg-[var(--accent-soft)] p-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">Confirmed</p>
          <p className="mt-2 font-[family-name:var(--font-sora)] text-xl font-semibold">
            You’re on the book, {confirmed.customerName}.
          </p>
          <p className="mt-1 text-sm text-black/70">
            We’ll hold the chair for {formatPhoneDisplay(confirmed.customerPhone)}. Cancel any time
            before the slot starts.
          </p>
        </div>
      ) : null}

      <div className="flex gap-2">
        {(
          [
            ["upcoming", "Upcoming"],
            ["today", "Today"],
            ["cancelled", "Cancelled"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`border px-3 py-1.5 text-sm ${
              filter === key ? "border-black bg-black text-white" : "border-black/15"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={filter === "cancelled" ? "No cancellations" : "No visits on the book"}
          body={
            filter === "upcoming"
              ? "Nothing upcoming in this browser. Book a service to hold a chair."
              : filter === "today"
                ? "The floor is clear for the rest of today — or the remaining appointments already started."
                : "Cancelled visits will land here so the chair can be rebooked."
          }
          action={
            <Link href="/" className="bg-black px-4 py-2 text-sm text-white">
              Book a visit
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-black/10 border border-black/10">
          {rows.map((booking) => {
            const service = services.find((item) => item.id === booking.serviceId);
            const stylist = stylists.find((item) => item.id === booking.stylistId);
            const canCancel = booking.status === "confirmed" && booking.startMs >= Date.now();
            return (
              <li key={booking.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-[family-name:var(--font-sora)] font-semibold">
                    {service?.name ?? "Unknown service"}
                  </p>
                  <p className="text-sm text-black/60">
                    {stylist?.name} · {formatLongDate(ymdInIst(booking.startMs))} ·{" "}
                    {formatSlotLabel(booking.startMs)}–{formatSlotLabel(bookingEndMs(booking.startMs, booking.durationMinutes))}
                  </p>
                  <p className="text-sm text-black/50">
                    {booking.customerName} · {formatPhoneDisplay(booking.customerPhone)}
                    {service ? ` · ${formatPriceInr(service.priceInr)}` : null}
                  </p>
                </div>
                {canCancel ? (
                  <button
                    type="button"
                    className="border border-black/20 px-3 py-2 text-sm hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    onClick={() => {
                      const result = cancelBooking(booking.id);
                      setActionError(result.ok ? null : result.error);
                    }}
                  >
                    Cancel
                  </button>
                ) : (
                  <span className="text-xs uppercase tracking-[0.16em] text-black/35">
                    {booking.status}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
