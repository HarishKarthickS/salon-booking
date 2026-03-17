"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SALON_AREA, SALON_NAME } from "@/data/seed";

const LINKS = [
  { href: "/", label: "Book" },
  { href: "/services", label: "Services" },
  { href: "/stylists", label: "Stylists" },
  { href: "/bookings", label: "My visits" },
  { href: "/staff", label: "Floor" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-full bg-white text-black">
      <header className="sticky top-0 z-30 border-b border-black bg-black text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3">
          <Link href="/" className="min-w-0">
            <p className="truncate text-[11px] uppercase tracking-[0.28em] text-white/60">
              {SALON_AREA}
            </p>
            <p className="font-[family-name:var(--font-sora)] text-lg font-semibold tracking-tight">
              {SALON_NAME}
            </p>
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-1 text-sm">
            {LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-3 py-1.5 transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-white"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <footer className="border-t border-black/10 px-4 py-6 text-center text-xs text-black/50">
        Local booking book · times in IST (UTC+05:30) · no payments
      </footer>
    </div>
  );
}
