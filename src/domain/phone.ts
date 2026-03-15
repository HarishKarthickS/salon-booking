const PHONE_RE = /^[6-9]\d{9}$/;

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s-]/g, "").replace(/^\+91/, "").replace(/^0/, "");
}

export function isValidIndianMobile(raw: string): boolean {
  return PHONE_RE.test(normalizePhone(raw));
}

export function formatPhoneDisplay(raw: string): string {
  const digits = normalizePhone(raw);
  if (digits.length !== 10) {
    return raw;
  }
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}
