"use client";

import { useSalon } from "@/data/salon-store";
import { CATEGORY_LABEL } from "@/domain/categories";
import { EmptyState, LoadingBlock } from "@/ui/empty-state";
import { StylistCard } from "@/ui/stylist-card";

export default function StylistsPage() {
  const { stylists, services, hydrated } = useSalon();

  if (!hydrated) {
    return <LoadingBlock />;
  }

  if (stylists.length === 0) {
    return (
      <EmptyState
        title="No stylists rostered"
        body="The floor list is empty. Restore the seeded salon week from the day sheet."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.28em] text-black/40">Roster</p>
        <h1 className="mt-1 font-[family-name:var(--font-sora)] text-3xl font-semibold">Stylists</h1>
        <p className="mt-2 max-w-xl text-sm text-black/55">
          Working hours and service maps decide who can take your booking. Priya is color-only; Leela is nails.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {stylists.map((stylist) => {
          const offered = services.filter((service) => stylist.serviceIds.includes(service.id));
          return (
            <div key={stylist.id} className="space-y-3">
              <StylistCard stylist={stylist} />
              <p className="text-xs uppercase tracking-[0.16em] text-black/40">Takes</p>
              <ul className="flex flex-wrap gap-1">
                {offered.map((service) => (
                  <li key={service.id} className="border border-black/10 px-2 py-1 text-xs">
                    {CATEGORY_LABEL[service.category]} · {service.name} · {service.durationMinutes}m
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
