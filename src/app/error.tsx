"use client";

import { ErrorBanner } from "@/ui/empty-state";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4 py-10">
      <h1 className="font-[family-name:var(--font-sora)] text-2xl font-semibold">The desk hit a snag</h1>
      <ErrorBanner message={error.message || "Something failed while loading the book."} />
      <button type="button" onClick={reset} className="bg-black px-4 py-2 text-sm text-white">
        Try again
      </button>
    </div>
  );
}
