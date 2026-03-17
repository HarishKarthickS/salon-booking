import type { Metadata } from "next";
import { Sora } from "next/font/google";
import { AppProviders } from "./providers";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Atelier Mira · Salon booking",
  description: "Book cut, color, and nail services with duration-aware chairs at Atelier Mira.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sora.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-[family-name:var(--font-sora)]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
