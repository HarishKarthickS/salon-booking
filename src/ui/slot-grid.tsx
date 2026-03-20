import type { TimeSlot } from "@/domain/types";

export function SlotGrid({
  slots,
  selectedStartMs,
  onSelect,
}: {
  slots: TimeSlot[];
  selectedStartMs?: number;
  onSelect: (startMs: number) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
      {slots.map((slot) => {
        const selected = slot.startMs === selectedStartMs;
        return (
          <button
            key={slot.startMs}
            type="button"
            onClick={() => onSelect(slot.startMs)}
            className={`border px-2 py-2 text-sm ${
              selected
                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "border-black/15 bg-white hover:border-black"
            }`}
          >
            {slot.label}
          </button>
        );
      })}
    </div>
  );
}

export const BOOKING_STEPS = ["Service", "Stylist", "Time", "Details"] as const;

export function Stepper({ step }: { step: 0 | 1 | 2 | 3 }) {
  return (
    <ol className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.18em] text-black/40">
      {BOOKING_STEPS.map((label, index) => (
        <li
          key={label}
          className={index === step ? "text-[var(--accent)]" : index < step ? "text-black" : ""}
        >
          {String(index + 1).padStart(2, "0")} {label}
          {index < BOOKING_STEPS.length - 1 ? <span className="ml-2 text-black/20">/</span> : null}
        </li>
      ))}
    </ol>
  );
}
