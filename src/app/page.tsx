"use client";

import { BookingWizard } from "@/ui/booking-wizard";
import { LoadingBlock } from "@/ui/empty-state";
import { useSalon } from "@/data/salon-store";

export default function HomePage() {
  const { hydrated } = useSalon();
  if (!hydrated) {
    return <LoadingBlock />;
  }
  return <BookingWizard />;
}
