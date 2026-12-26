# Atelier Mira — salon booking

Local Next.js desk for a Chennai salon. Book **cut / color / nails** against stylists who actually offer the service, then pick a **duration-aware** slot. Times are IST (`+05:30`). Visits persist in `localStorage`.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## What you can do

- Browse the service menu with duration and INR price; filter by category or search (empty “nothing matches” state)
- Inspect stylists, working hours (Monday closed; Arjun late Wednesday; Priya color-only, off Sunday)
- Book: service → stylist → date → open slots that fit the service length around existing visits
- Enter guest name + 10-digit Indian mobile; confirmation lands on **My visits**
- Cancel upcoming visits; browse today / cancelled
- **Floor** day sheet: who is booked when, filtered by stylist
- Restore the seeded salon week if the book gets messy
- Storage errors surface in-page if `localStorage` is blocked

Bookings are local demonstrations; accounts and payment processing are outside the current scope.

## Stack

Next.js + TypeScript, layered as `src/domain`, `src/data`, `src/ui`.

![Booking desk](docs/booking-desk.png)
