const IST_OFFSET = "+05:30";

export function ymdInIst(ms: number = Date.now()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(ms));
  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  if (!year || !month || !day) {
    throw new Error("Could not format IST calendar date");
  }
  return `${year}-${month}-${day}`;
}

export function startOfIstDay(ymd: string): number {
  const ms = Date.parse(`${ymd}T00:00:00${IST_OFFSET}`);
  if (Number.isNaN(ms)) {
    throw new Error(`Invalid calendar date ${ymd}`);
  }
  return ms;
}

export function addIstDays(ymd: string, days: number): string {
  return ymdInIst(startOfIstDay(ymd) + days * 24 * 60 * 60 * 1000);
}

export function weekdayInIst(ymd: string): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  const utcDay = new Date(`${ymd}T12:00:00${IST_OFFSET}`).getUTCDay();
  return utcDay as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export function minutesToClock(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const suffix = hours >= 12 ? "pm" : "am";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes.toString().padStart(2, "0")} ${suffix}`;
}

export function formatSlotLabel(startMs: number): string {
  const startMinutes = Math.floor((startMs - startOfIstDay(ymdInIst(startMs))) / 60000);
  return minutesToClock(startMinutes);
}

export function formatLongDate(ymd: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${ymd}T12:00:00${IST_OFFSET}`));
}

export function formatPriceInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
