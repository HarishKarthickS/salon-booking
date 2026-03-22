"use client";

import { useMemo, useState } from "react";
import { bookingsOnDay, useSalon } from "@/data/salon-store";
import { addIstDays, formatLongDate, formatSlotLabel, minutesToClock, ymdInIst } from "@/domain/clock";
import { bookingEndMs, hoursForDate } from "@/domain/slots";
import { EmptyState, LoadingBlock } from "./empty-state";

export function StaffDaySheet() {
  const { stylists, bookings, services, hydrated } = useSalon();
  const [ymd, setYmd] = useState(ymdInIst());
  const [stylistFilter, setStylistFilter] = useState<string>("all");

  const visible = stylists.filter((item) => stylistFilter === "all" || item.id === stylistFilter);
  const dayBookings = bookingsOnDay(bookings, ymd);

  const columns = useMemo(() => {
    return visible.map((stylist) => {
      const hours = hoursForDate(stylist, ymd);
      const items = dayBookings.filter((booking) => booking.stylistId === stylist.id);
      return { stylist, hours, items };
    });
  }, [visible, ymd, dayBookings]);

  if (!hydrated) {
    return <LoadingBlock label="Loading the floor…" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-black/40">Studio floor</p>
          <h1 className="mt-1 font-[family-name:var(--font-sora)] text-3xl font-semibold">
            Day sheet
          </h1>
          <p className="mt-2 max-w-xl text-sm text-black/55">
            Who is in the chair, and when. Blocks are drawn from each booking’s duration so a 150-minute foil
            occupies the afternoon it actually needs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="border border-black/15 px-3 py-2 text-sm"
            onClick={() => setYmd(addIstDays(ymd, -1))}
          >
            Prev
          </button>
          <span className="border border-black px-3 py-2 text-sm">{formatLongDate(ymd)}</span>
          <button
            type="button"
            className="border border-black/15 px-3 py-2 text-sm"
            onClick={() => setYmd(addIstDays(ymd, 1))}
          >
            Next
          </button>
          <button
            type="button"
            className="border border-black bg-black px-3 py-2 text-sm text-white"
            onClick={() => setYmd(ymdInIst())}
          >
            Today
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStylistFilter("all")}
          className={`border px-3 py-1.5 text-sm ${
            stylistFilter === "all" ? "border-black bg-black text-white" : "border-black/15"
          }`}
        >
          Whole floor
        </button>
        {stylists.map((stylist) => (
          <button
            key={stylist.id}
            type="button"
            onClick={() => setStylistFilter(stylist.id)}
            className={`border px-3 py-1.5 text-sm ${
              stylistFilter === stylist.id ? "border-black bg-black text-white" : "border-black/15"
            }`}
          >
            {stylist.name.split(" ")[0]}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {columns.map(({ stylist, hours, items }) => (
          <article key={stylist.id} className="border border-black/10">
            <header className="flex items-center justify-between border-b border-black/10 bg-black px-4 py-3 text-white">
              <div>
                <p className="font-[family-name:var(--font-sora)] font-semibold">{stylist.name}</p>
                <p className="text-xs text-white/60">{stylist.role}</p>
              </div>
              <p className="text-xs uppercase tracking-wider text-white/50">
                {hours
                  ? `${minutesToClock(hours.openMinutes)}–${minutesToClock(hours.closeMinutes)}`
                  : "Off"}
              </p>
            </header>
            {!hours ? (
              <EmptyState title="Not on the floor" body="This stylist is rostered off for the selected date." />
            ) : items.length === 0 ? (
              <EmptyState
                title="Clear book"
                body="No confirmed visits. Walk-ins can take any duration-aware slot inside working hours."
              />
            ) : (
              <ul className="divide-y divide-black/5">
                {items.map((booking) => {
                  const service = services.find((item) => item.id === booking.serviceId);
                  const end = bookingEndMs(booking.startMs, booking.durationMinutes);
                  return (
                    <li key={booking.id} className="flex gap-3 px-4 py-3">
                      <div className="w-24 shrink-0 text-sm font-medium">
                        {formatSlotLabel(booking.startMs)}
                        <span className="block text-xs font-normal text-black/40">
                          {formatSlotLabel(end)}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{booking.customerName}</p>
                        <p className="text-xs text-black/50">
                          {service?.name} · {booking.durationMinutes} min
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
