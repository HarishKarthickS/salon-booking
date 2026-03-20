"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useSalon } from "@/data/salon-store";
import { CATEGORY_HINT, CATEGORY_LABEL, CATEGORY_ORDER } from "@/domain/categories";
import { addIstDays, formatLongDate, formatPriceInr, formatSlotLabel, ymdInIst } from "@/domain/clock";
import { stylistOffersService } from "@/domain/booking";
import { isValidIndianMobile } from "@/domain/phone";
import type { ServiceCategory } from "@/domain/types";
import { EmptyState, ErrorBanner } from "./empty-state";
import { ServiceCard } from "./service-card";
import { SlotGrid, Stepper } from "./slot-grid";
import { StylistCard, workingHoursLabel } from "./stylist-card";

function dateOptions(fromYmd: string, count = 14): string[] {
  return Array.from({ length: count }, (_, index) => addIstDays(fromYmd, index));
}

export function BookingWizard() {
  const router = useRouter();
  const { services, stylists, slotsFor, confirmBooking, storageError, hydrated } = useSalon();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ServiceCategory | "all">("all");
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [stylistId, setStylistId] = useState<string | null>(null);
  const [ymd, setYmd] = useState(ymdInIst());
  const [startMs, setStartMs] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const service = services.find((item) => item.id === serviceId) ?? null;
  const stylist = stylists.find((item) => item.id === stylistId) ?? null;

  const filteredServices = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return services.filter((item) => {
      if (category !== "all" && item.category !== category) {
        return false;
      }
      if (!needle) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(needle) ||
        item.blurb.toLowerCase().includes(needle) ||
        CATEGORY_LABEL[item.category].toLowerCase().includes(needle)
      );
    });
  }, [services, category, query]);

  const eligibleStylists = stylists.filter((item) =>
    service ? stylistOffersService(item, service.id) : true,
  );

  const step: 0 | 1 | 2 | 3 = !service ? 0 : !stylist ? 1 : startMs === null ? 2 : 3;
  const slots = service && stylist ? slotsFor(stylist.id, ymd, service.durationMinutes) : [];
  const days = dateOptions(ymdInIst());

  function pickService(id: string) {
    setServiceId(id);
    setStylistId(null);
    setStartMs(null);
    setFormError(null);
  }

  function pickStylist(id: string) {
    setStylistId(id);
    setStartMs(null);
    setFormError(null);
  }

  function submit() {
    if (!service || !stylist || startMs === null) {
      setFormError("Finish choosing a service, stylist, and time.");
      return;
    }
    const result = confirmBooking({
      serviceId: service.id,
      stylistId: stylist.id,
      startMs,
      customerName: name,
      customerPhone: phone,
    });
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    router.push(`/bookings?confirmed=${result.booking.id}`);
  }

  if (!hydrated) {
    return null;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 border border-black bg-black px-5 py-8 text-white md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-white/50">Reserve a chair</p>
          <h1 className="mt-2 font-[family-name:var(--font-sora)] text-4xl font-semibold tracking-tight">
            Book at the desk
          </h1>
          <p className="mt-3 max-w-xl text-sm text-white/70">
            Pick a service, the stylist who actually does it, then a duration-aware slot. Closed Mondays.
          </p>
        </div>
        <Stepper step={step} />
      </div>

      {storageError ? <ErrorBanner message={storageError} /> : null}
      {formError ? <ErrorBanner message={formError} /> : null}

      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="font-[family-name:var(--font-sora)] text-xl font-semibold">Service</h2>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search cut, gloss, gel…"
            className="w-full border border-black/15 px-3 py-2 text-sm outline-none focus:border-black md:max-w-xs"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterChip
            label="All"
            active={category === "all"}
            onClick={() => setCategory("all")}
          />
          {CATEGORY_ORDER.map((key) => (
            <FilterChip
              key={key}
              label={CATEGORY_LABEL[key]}
              hint={CATEGORY_HINT[key]}
              active={category === key}
              onClick={() => setCategory(key)}
            />
          ))}
        </div>
        {filteredServices.length === 0 ? (
          <EmptyState
            title="Nothing matches"
            body="No service in this category matches that search. Clear the query or pick another family."
            action={
              <button
                type="button"
                className="text-sm font-medium text-[var(--accent)]"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((item) => (
              <ServiceCard
                key={item.id}
                service={item}
                selected={item.id === serviceId}
                onSelect={pickService}
              />
            ))}
          </div>
        )}
      </section>

      {service ? (
        <section className="space-y-4">
          <h2 className="font-[family-name:var(--font-sora)] text-xl font-semibold">Stylist</h2>
          {eligibleStylists.length === 0 ? (
            <EmptyState
              title="No one offers this"
              body="Every stylist on the floor is mapped to specific services. Choose another treatment."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {eligibleStylists.map((item) => (
                <StylistCard
                  key={item.id}
                  stylist={item}
                  selected={item.id === stylistId}
                  onSelect={pickStylist}
                />
              ))}
            </div>
          )}
        </section>
      ) : null}

      {service && stylist ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-[family-name:var(--font-sora)] text-xl font-semibold">Date & slot</h2>
            <p className="text-sm text-black/50">
              {service.durationMinutes} min with {stylist.name} · {workingHoursLabel(stylist, ymd)}
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {days.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => {
                  setYmd(day);
                  setStartMs(null);
                }}
                className={`min-w-[5.5rem] border px-3 py-2 text-left text-sm ${
                  day === ymd
                    ? "border-black bg-black text-white"
                    : "border-black/15 hover:border-black"
                }`}
              >
                {formatLongDate(day)}
              </button>
            ))}
          </div>
          {slots.length === 0 ? (
            <EmptyState
              title="No open slots"
              body="This stylist is off, already fully booked for that duration, or the remaining windows are shorter than the service."
            />
          ) : (
            <SlotGrid slots={slots} selectedStartMs={startMs ?? undefined} onSelect={setStartMs} />
          )}
        </section>
      ) : null}

      {service && stylist && startMs !== null ? (
        <section className="border border-black p-5">
          <h2 className="font-[family-name:var(--font-sora)] text-xl font-semibold">Guest details</h2>
          <p className="mt-1 text-sm text-black/55">
            {service.name} · {formatSlotLabel(startMs)} {formatLongDate(ymdInIst(startMs))} ·{" "}
            {formatPriceInr(service.priceInr)}
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-xs uppercase tracking-[0.16em] text-black/45">Name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1 w-full border border-black/15 px-3 py-2 outline-none focus:border-black"
                autoComplete="name"
              />
            </label>
            <label className="block text-sm">
              <span className="text-xs uppercase tracking-[0.16em] text-black/45">Mobile</span>
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="mt-1 w-full border border-black/15 px-3 py-2 outline-none focus:border-black"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="10-digit number"
              />
            </label>
          </div>
          {phone && !isValidIndianMobile(phone) ? (
            <p className="mt-2 text-sm text-[var(--accent)]">Use a 10-digit Indian mobile starting 6–9.</p>
          ) : null}
          <button
            type="button"
            onClick={submit}
            className="mt-6 bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white hover:bg-[#c2185b]"
          >
            Confirm visit
          </button>
        </section>
      ) : null}

      <p className="text-sm text-black/45">
        Prefer browsing first? See the{" "}
        <Link href="/services" className="underline">
          menu
        </Link>{" "}
        or{" "}
        <Link href="/stylists" className="underline">
          floor roster
        </Link>
        .
      </p>
    </div>
  );
}

function FilterChip({
  label,
  hint,
  active,
  onClick,
}: {
  label: string;
  hint?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={hint}
      onClick={onClick}
      className={`border px-3 py-1.5 text-sm ${
        active ? "border-black bg-black text-white" : "border-black/15 hover:border-black"
      }`}
    >
      {label}
    </button>
  );
}
