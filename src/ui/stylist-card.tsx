import { hoursForDate } from "@/domain/slots";
import { minutesToClock, weekdayInIst } from "@/domain/clock";
import type { Stylist } from "@/domain/types";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function hoursSummary(stylist: Stylist): string {
  const sample = hoursForDate(stylist, "2026-09-08");
  if (!sample) {
    return "Hours vary";
  }
  return `${minutesToClock(sample.openMinutes)}–${minutesToClock(sample.closeMinutes)}`;
}

export function StylistCard({
  stylist,
  selected,
  disabled,
  onSelect,
}: {
  stylist: Stylist;
  selected?: boolean;
  disabled?: boolean;
  onSelect?: (id: string) => void;
}) {
  const inner = (
    <>
      <div className="flex items-center gap-3">
        <div
          className="flex h-11 w-11 items-center justify-center text-sm font-semibold text-white"
          style={{ background: stylist.accent }}
          aria-hidden
        >
          {stylist.name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)}
        </div>
        <div>
          <h3 className="font-[family-name:var(--font-sora)] font-semibold">{stylist.name}</h3>
          <p className="text-xs text-black/50">{stylist.role}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-black/65">{stylist.bio}</p>
      <div className="mt-4 flex flex-wrap gap-1">
        {DAY_NAMES.map((label, index) => {
          const block = stylist.hours[index as 0 | 1 | 2 | 3 | 4 | 5 | 6];
          return (
            <span
              key={label}
              className={`px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${
                block ? "bg-black text-white" : "bg-black/5 text-black/35 line-through"
              }`}
            >
              {label}
            </span>
          );
        })}
      </div>
    </>
  );

  if (!onSelect) {
    return <article className="border border-black/10 p-4">{inner}</article>;
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(stylist.id)}
      className={`w-full border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        selected
          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
          : "border-black/10 hover:border-black"
      }`}
    >
      {inner}
    </button>
  );
}

export function workingHoursLabel(stylist: Stylist, ymd: string): string {
  const block = hoursForDate(stylist, ymd);
  if (!block) {
    return `Off ${DAY_NAMES[weekdayInIst(ymd)]}`;
  }
  return `${minutesToClock(block.openMinutes)}–${minutesToClock(block.closeMinutes)}`;
}
