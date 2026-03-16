import { addIstDays, startOfIstDay, ymdInIst } from "@/domain/clock";
import type { Booking, DayHours, Service, Stylist, Weekday } from "@/domain/types";

function hours(openHour: number, closeHour: number): DayHours {
  return { openMinutes: openHour * 60, closeMinutes: closeHour * 60 };
}

function studioWeek(closed: Weekday[] = [1]): Record<Weekday, DayHours> {
  const map = {} as Record<Weekday, DayHours>;
  for (let day = 0; day <= 6; day += 1) {
    const weekday = day as Weekday;
    map[weekday] = closed.includes(weekday) ? null : hours(10, 19);
  }
  return map;
}

export const SALON_NAME = "Atelier Mira";
export const SALON_AREA = "T. Nagar, Chennai";

export const SERVICES: Service[] = [
  {
    id: "svc-womens-cut",
    name: "Women’s cut & finish",
    category: "cut",
    durationMinutes: 45,
    priceInr: 850,
    blurb: "Consultation, cut, and blow-dry with Mira’s texture map.",
  },
  {
    id: "svc-mens-cut",
    name: "Men’s cut",
    category: "cut",
    durationMinutes: 30,
    priceInr: 450,
    blurb: "Clipper and scissor work, washed and styled.",
  },
  {
    id: "svc-kids-cut",
    name: "Kids’ cut",
    category: "cut",
    durationMinutes: 25,
    priceInr: 350,
    blurb: "Under 12, with a patience buffer built into the chair time.",
  },
  {
    id: "svc-blowout",
    name: "Blow-dry styling",
    category: "cut",
    durationMinutes: 30,
    priceInr: 500,
    blurb: "Smooth, volume, or soft wave — 30 minutes at the basin.",
  },
  {
    id: "svc-root-touch",
    name: "Root touch-up",
    category: "color",
    durationMinutes: 90,
    priceInr: 2200,
    blurb: "Regrowth blend plus a gloss rinse.",
  },
  {
    id: "svc-full-color",
    name: "Full color",
    category: "color",
    durationMinutes: 120,
    priceInr: 3800,
    blurb: "All-over formula, process, and toner.",
  },
  {
    id: "svc-highlights",
    name: "Highlights / foils",
    category: "color",
    durationMinutes: 150,
    priceInr: 4500,
    blurb: "Partial or full foils; duration-aware of process time.",
  },
  {
    id: "svc-gloss",
    name: "Gloss treatment",
    category: "color",
    durationMinutes: 45,
    priceInr: 1400,
    blurb: "Tone refresh without a full color service.",
  },
  {
    id: "svc-mani",
    name: "Classic manicure",
    category: "nails",
    durationMinutes: 40,
    priceInr: 700,
    blurb: "Shape, cuticle, cream, and polish.",
  },
  {
    id: "svc-gel-mani",
    name: "Gel manicure",
    category: "nails",
    durationMinutes: 60,
    priceInr: 1200,
    blurb: "Soak-off prep and gel color cured in-lamp.",
  },
  {
    id: "svc-pedi",
    name: "Studio pedicure",
    category: "nails",
    durationMinutes: 50,
    priceInr: 900,
    blurb: "Soak, file, and polish with a longer chair block.",
  },
  {
    id: "svc-nail-art",
    name: "Nail art add-on",
    category: "nails",
    durationMinutes: 20,
    priceInr: 400,
    blurb: "Short add-on after a manicure; book on its own only if the nail desk is free.",
  },
];

export const STYLISTS: Stylist[] = [
  {
    id: "sty-mira",
    name: "Mira Krishnan",
    role: "Owner · cut & color",
    bio: "Fifteen years in Chennai salons. Takes the long color blocks.",
    serviceIds: [
      "svc-womens-cut",
      "svc-blowout",
      "svc-root-touch",
      "svc-full-color",
      "svc-highlights",
      "svc-gloss",
    ],
    hours: studioWeek(),
    accent: "#1a1a1a",
  },
  {
    id: "sty-arjun",
    name: "Arjun Vel",
    role: "Senior stylist · cut",
    bio: "Fast, precise cuts. Closed Wednesday mornings for teaching.",
    serviceIds: ["svc-womens-cut", "svc-mens-cut", "svc-kids-cut", "svc-blowout"],
    hours: {
      ...studioWeek(),
      3: { openMinutes: 13 * 60, closeMinutes: 19 * 60 },
    },
    accent: "#2c2c2c",
  },
  {
    id: "sty-priya",
    name: "Priya Nair",
    role: "Colorist",
    bio: "Foils and gloss only — she does not take haircuts.",
    serviceIds: ["svc-root-touch", "svc-full-color", "svc-highlights", "svc-gloss"],
    hours: studioWeek([1, 0]),
    accent: "#E91E63",
  },
  {
    id: "sty-leela",
    name: "Leela Fernandez",
    role: "Nail desk",
    bio: "Gel, art, and pedicures. Tuesday–Sunday, 10–7.",
    serviceIds: ["svc-mani", "svc-gel-mani", "svc-pedi", "svc-nail-art"],
    hours: studioWeek(),
    accent: "#111111",
  },
];

function slotOn(ymd: string, hour: number, minute = 0): number {
  return startOfIstDay(ymd) + (hour * 60 + minute) * 60 * 1000;
}

export function seedBookings(nowMs: number = Date.now()): Booking[] {
  const today = ymdInIst(nowMs);
  const day = (offset: number) => addIstDays(today, offset);
  const createdMs = nowMs - 36 * 60 * 60 * 1000;

  const rows: Array<Omit<Booking, "id" | "status" | "createdMs"> & { id: string; status?: Booking["status"] }> = [
    {
      id: "bk-mira-color",
      serviceId: "svc-full-color",
      stylistId: "sty-mira",
      startMs: slotOn(day(0), 10, 0),
      durationMinutes: 120,
      customerName: "Ananya Rao",
      customerPhone: "9840011122",
    },
    {
      id: "bk-arjun-mens",
      serviceId: "svc-mens-cut",
      stylistId: "sty-arjun",
      startMs: slotOn(day(0), 11, 0),
      durationMinutes: 30,
      customerName: "Karthik Subramanian",
      customerPhone: "9884012345",
    },
    {
      id: "bk-leela-gel",
      serviceId: "svc-gel-mani",
      stylistId: "sty-leela",
      startMs: slotOn(day(0), 14, 0),
      durationMinutes: 60,
      customerName: "Meera Iyer",
      customerPhone: "9003011122",
    },
    {
      id: "bk-priya-foils",
      serviceId: "svc-highlights",
      stylistId: "sty-priya",
      startMs: slotOn(day(1), 10, 0),
      durationMinutes: 150,
      customerName: "Divya Menon",
      customerPhone: "9790012233",
    },
    {
      id: "bk-mira-cut",
      serviceId: "svc-womens-cut",
      stylistId: "sty-mira",
      startMs: slotOn(day(2), 16, 0),
      durationMinutes: 45,
      customerName: "Sneha Patel",
      customerPhone: "9444415566",
    },
    {
      id: "bk-arjun-kids",
      serviceId: "svc-kids-cut",
      stylistId: "sty-arjun",
      startMs: slotOn(day(3), 17, 30),
      durationMinutes: 25,
      customerName: "Rohit Sharma",
      customerPhone: "9820017788",
    },
    {
      id: "bk-leela-pedi",
      serviceId: "svc-pedi",
      stylistId: "sty-leela",
      startMs: slotOn(day(4), 11, 0),
      durationMinutes: 50,
      customerName: "Lakshmi Narayan",
      customerPhone: "9962513344",
    },
    {
      id: "bk-cancelled",
      serviceId: "svc-blowout",
      stylistId: "sty-arjun",
      startMs: slotOn(day(2), 12, 0),
      durationMinutes: 30,
      customerName: "Nisha Abraham",
      customerPhone: "9092014455",
      status: "cancelled",
    },
  ];

  return rows
    .filter((row) => {
      const ymd = ymdInIst(row.startMs);
      const weekday = new Date(`${ymd}T12:00:00+05:30`).getUTCDay();
      if (weekday === 1) {
        return false;
      }
      if (row.stylistId === "sty-priya" && weekday === 0) {
        return false;
      }
      return true;
    })
    .map((row) => ({
      id: row.id,
      serviceId: row.serviceId,
      stylistId: row.stylistId,
      startMs: row.startMs,
      durationMinutes: row.durationMinutes,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      status: row.status ?? "confirmed",
      createdMs,
    }));
}
