import { CATEGORY_LABEL } from "@/domain/categories";
import { formatPriceInr } from "@/domain/clock";
import type { Service } from "@/domain/types";

export function ServiceCard({
  service,
  selected,
  onSelect,
}: {
  service: Service;
  selected?: boolean;
  onSelect?: (id: string) => void;
}) {
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-black/45">
            {CATEGORY_LABEL[service.category]}
          </p>
          <h3 className="mt-1 font-[family-name:var(--font-sora)] text-lg font-semibold leading-tight">
            {service.name}
          </h3>
        </div>
        <p className="shrink-0 text-sm font-medium">{formatPriceInr(service.priceInr)}</p>
      </div>
      <p className="mt-2 text-sm text-black/60">{service.blurb}</p>
      <p className="mt-4 text-xs uppercase tracking-[0.16em] text-black/45">
        {service.durationMinutes} min
      </p>
    </>
  );

  if (!onSelect) {
    return <article className="border border-black/10 bg-white p-4">{inner}</article>;
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(service.id)}
      className={`w-full border p-4 text-left transition-colors ${
        selected
          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
          : "border-black/10 bg-white hover:border-black"
      }`}
    >
      {inner}
    </button>
  );
}
