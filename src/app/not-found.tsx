import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 py-16 text-center">
      <p className="text-xs uppercase tracking-[0.28em] text-black/40">404</p>
      <h1 className="font-[family-name:var(--font-sora)] text-3xl font-semibold">No chair at that URL</h1>
      <p className="text-sm text-black/55">That path is not on the salon floor.</p>
      <Link href="/" className="inline-block bg-[var(--accent)] px-4 py-2 text-sm text-white">
        Back to booking
      </Link>
    </div>
  );
}
