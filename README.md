# Car Dealership: Ember Row

A demo car dealership with film-like scrolling, a real 3D studio and a working booking desk.

**Run it:** `npm install`, then `npm run dev`, then open http://localhost:3000. The first run creates `.env.local` and prints the password for `/admin`.

**Put it live:** see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Vercel.

## What it does
- **Home:** a car switches its headlights on and drives towards you as you scroll, a cover slides off the car of the week while its numbers wind up, cars stand on a curved showroom floor you can drag, and a 3D car you can turn, paint and open.
- **Cars:** filters, sort, saved cars, side by side compare, car pages with gallery, payment dial and similar cars.
- **Booking:** pick a car, a day and a free hour. Each booking has its own page with a calendar file and a cancel button.
- **Dealer tools:** 48 hour hold, trade-in form, questions, finance calculator.
- **Desk (`/admin`):** test drives, holds, messages, prices, miles and sold signs.

## How it is built
| Part | Choice |
| --- | --- |
| Pages | Next.js 16, React 19, TypeScript, plain CSS |
| Motion | GSAP ScrollTrigger, Lenis, and films played frame by frame on a canvas (`src/components/strip.ts`) |
| 3D | three.js with its own studio lights (`src/components/studio-scene.ts`), loaded only when you get near it |
| Data | PostgreSQL. On your computer it runs inside the app (PGlite), so there is nothing to install |

- The database itself refuses two drives in one car at one time, more than two drives in one hour, and two holds on one car.
- A double click makes one booking. All times are in the showroom's own time zone, also across daylight saving.
- People who ask their device for less motion get a calm version. Browsers without 3D get a clear message.

## Checks
- `npm test`: 15 tests for stock, finance, opening hours, bookings, holds and sign-in.
- `npm run build && npm start`, then `npm run test:e2e`: every page on five screen types, then the full journey in a real browser.

## Before a real dealer uses this
Add confirmation emails, replace the films and photos with their own, check the car data in `src/lib/cars.ts`, put a shared rate limiter in front, and change `robots` in `src/app/layout.tsx`.
