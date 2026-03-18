"use client";

import { useMemo, useState } from "react";
import { useSalon } from "@/data/salon-store";
import { CATEGORY_LABEL, CATEGORY_ORDER } from "@/domain/categories";
import type { ServiceCategory } from "@/domain/types";
import { EmptyState, LoadingBlock } from "@/ui/empty-state";
import { ServiceCard } from "@/ui/service-card";
import Link from "next/link";

export default function ServicesPage() {
  const { services, hydrated } = useSalon();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ServiceCategory | "all">("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return services.filter((item) => {
      if (category !== "all" && item.category !== category) {
        return false;
      }
      if (!needle) {
        return true;
      }
      return item.name.toLowerCase().includes(needle) || item.blurb.toLowerCase().includes(needle);
    });
  }, [services, query, category]);

  if (!hydrated) {
    return <LoadingBlock />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-black/40">Menu</p>
          <h1 className="mt-1 font-[family-name:var(--font-sora)] text-3xl font-semibold">Services</h1>
          <p className="mt-2 max-w-xl text-sm text-black/55">
            Every treatment carries a duration and a price. The book will not offer a slot shorter than the
            service needs.
          </p>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter the menu…"
          className="border border-black/15 px-3 py-2 text-sm outline-none focus:border-black md:w-64"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`border px-3 py-1.5 text-sm ${
            category === "all" ? "border-black bg-black text-white" : "border-black/15"
          }`}
        >
          All
        </button>
        {CATEGORY_ORDER.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            className={`border px-3 py-1.5 text-sm ${
              category === key ? "border-black bg-black text-white" : "border-black/15"
            }`}
          >
            {CATEGORY_LABEL[key]}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <EmptyState
          title="No services match"
          body="Try another category or a shorter search. The catalog is cut, color, and nails only."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <Link key={service.id} href="/">
              <ServiceCard service={service} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
