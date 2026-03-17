"use client";

import { Shell } from "@/ui/shell";
import { SalonProvider } from "@/data/salon-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SalonProvider>
      <Shell>{children}</Shell>
    </SalonProvider>
  );
}
