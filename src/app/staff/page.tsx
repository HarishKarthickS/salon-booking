"use client";

import { useSalon } from "@/data/salon-store";
import { StaffDaySheet } from "@/ui/staff-day-sheet";

export default function StaffPage() {
  const { restoreSeed } = useSalon();
  return (
    <div className="space-y-6">
      <StaffDaySheet />
      <button
        type="button"
        onClick={restoreSeed}
        className="text-sm text-black/45 underline hover:text-black"
      >
        Restore seeded salon week
      </button>
    </div>
  );
}
