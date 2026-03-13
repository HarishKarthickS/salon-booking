export type ServiceCategory = "cut" | "color" | "nails";

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type DayHours = {
  openMinutes: number;
  closeMinutes: number;
} | null;

export type Service = {
  id: string;
  name: string;
  category: ServiceCategory;
  durationMinutes: number;
  priceInr: number;
  blurb: string;
};

export type Stylist = {
  id: string;
  name: string;
  role: string;
  bio: string;
  serviceIds: string[];
  hours: Record<Weekday, DayHours>;
  accent: string;
};

export type BookingStatus = "confirmed" | "cancelled";

export type Booking = {
  id: string;
  serviceId: string;
  stylistId: string;
  startMs: number;
  durationMinutes: number;
  customerName: string;
  customerPhone: string;
  status: BookingStatus;
  createdMs: number;
};

export type TimeSlot = {
  startMs: number;
  endMs: number;
  label: string;
};

export type BookingDraft = {
  serviceId: string;
  stylistId: string;
  startMs: number;
  customerName: string;
  customerPhone: string;
};
