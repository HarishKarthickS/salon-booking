export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="border border-dashed border-black/20 bg-[#fafafa] px-6 py-12 text-center">
      <p className="font-[family-name:var(--font-sora)] text-lg font-semibold">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-black/60">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3 text-sm text-black"
    >
      {message}
    </div>
  );
}

export function LoadingBlock({ label = "Loading the book…" }: { label?: string }) {
  return (
    <div className="animate-pulse space-y-3" aria-busy="true" aria-live="polite">
      <div className="h-4 w-40 bg-black/10" />
      <div className="h-24 bg-black/5" />
      <div className="h-24 bg-black/5" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
