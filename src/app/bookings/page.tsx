"use client";

import { Suspense } from "react";
import { AppointmentList } from "@/ui/appointment-list";
import { LoadingBlock } from "@/ui/empty-state";

export default function BookingsPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading visits…" />}>
      <AppointmentList />
    </Suspense>
  );
}
