# House and land

A second business on the same engine. Read the "Two businesses, one engine"
section of `CLAUDE.md` first for the rules; this file is the practical side.

## Running it as its own site

The house and land site is a separate **deployment** of this repo with one
extra build setting:

```
NEXT_PUBLIC_SITE_SEGMENT=house_land
NEXT_PUBLIC_SITE_URL=https://homes.yourdomain.com.au
NEXT_PUBLIC_SITE_NAME=Your House & Land Brand
NEXT_PUBLIC_CONTACT_EMAIL=...
```

These are inlined at build time, so changing one means rebuilding. Give this
deployment its **own database volume**: leads from the two businesses are kept
apart by `segment`, but there is no reason to share a file.

Without `NEXT_PUBLIC_SITE_SEGMENT` the app is the commercial site, which also
serves the house and land hub at `/house-and-land` and the guides.

## What is built

| Piece | Where |
| --- | --- |
| Vocabulary (types, buyer types, priorities) | `src/lib/taxonomy.ts` |
| Qualification form (8 steps, opens with buyer type) | `src/components/InvestorForm.tsx` |
| Homepage / hub | `src/components/HouseLandHome.tsx` |
| Five guide pages (SEO) | `src/lib/content/house-land.ts` |
| Two paid-social pages at `/lp/*` | `src/lib/content/campaigns.ts` |
| Cost calculator lead magnet (`/house-and-land-cost-calculator`) | `src/components/HouseLandCalculator.tsx`, `src/lib/calculators/house-land.ts` |
| Email sequence (3 emails) | `src/lib/email/templates.ts` (`house_land_*`) |
| Admin: segment filter, buyer type, coverage types | `/admin/investors`, `/admin/coverage` |

## Before you launch

0. **Stamp duty is verified** against the State Revenue Office (rates pages
   and its own calculator, 28 November 2026): general rates, the PPR
   concession and the first home buyer exemption/reduction, on land only.
   Re-check when the SRO updates its rates. The fixtures and method are in
   `tests/calculator.test.ts`.
1. **Confirm what you are allowed to advertise.** Pages describe categories
   only: no builder, estate, address or package. Keep it that way unless your
   agreements say otherwise.
2. **Fee disclosure (done).** Copy says the service is free for buyers and
   that the developer or builder pays a commission. Keep it that way.
3. **Check your licensing position** (state rules on selling or taking a fee for
   property) and have a professional read the copy.
4. **Brand: EstateMatch Vic** (estatematchvic.com.au). Set as the default
   name, with a logo in `public/brand/estatematch-vic-*`. Before printing or
   paying for anything, check the name is free: the ASIC business names
   register, IP Australia's trade mark search, and the domain. Override with
   `NEXT_PUBLIC_SITE_NAME` and `NEXT_PUBLIC_LEGAL_NAME` (your registered
   entity) if needed.
5. **Record coverage** in `/admin/coverage` for house and land (type, suburb,
   price band). Matching is band-to-band, as for commercial. Without coverage
   nobody matches, and the owner is not told who is callable.
6. **HubSpot:** house and land leads are sent with the existing `commercial_*`
   property names. Segment and buyer type are not sent, because HubSpot rejects
   properties that don't exist yet. Create them there first, then map them in
   `src/lib/integrations/index.ts`.
7. **Privacy policy and terms** are still the commercial text. They need a house
   and land edit before launch.
