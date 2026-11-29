# Commercial Property Investor Platform — working notes

## The one rule

The public site markets **categories** of opportunity. The private database
holds **individual properties**. Nothing may cross that line.

Before merging any change, run:

```bash
npm run typecheck && npm test && npm run audit:privacy
```

`npm run audit:privacy -- <url>` additionally crawls a running server.

## What will fail the build

- A public route (anything under `src/app` that isn't `admin/` or
  `opportunity/`) importing `lib/repositories/opportunities` or `lib/db`.
- An admin page without `requireAdminPage()`, or a server action without
  `requireAdmin()`.
- An admin API route without `requireAdmin`.
- A public GET handler that returns data rather than 404.
- `Product`, `Offer`, `RealEstateListing` or price structured data on a public page.
- Banned public copy: a channel-partner name, "guaranteed return/rental/
  income/yield/capital/growth", "safe investment", "secure return", "high
  return", "our development", "our project", "secret stocklist", "exclusive stock".
- The sitemap importing a repository or listing `/admin`, `/api/` or `/opportunity/`.

## Route groups

`src/app` has four root layouts, one per group. This is not cosmetic:

- `(site)` — public marketing. Header, footer, analytics.
- `(campaign)` — paid landing pages at `/lp/*`. Analytics, no navigation
  (an outbound link leaks a click that was paid for). noindex.
- `(admin)` — no public chrome and **no analytics**: a nested layout would
  report URLs like `/admin/investors/42` to GA and Meta.
- `(presentation)` — same reasoning, plus `Referrer-Policy: no-referrer`.

Never add a top-level `src/app/layout.tsx` — it would wrap every group in the
public shell and reintroduce that leak. A test asserts it doesn't exist.

## Where things live

- `src/lib/taxonomy.ts` — the shared vocabulary. The `value` strings are
  persisted; changing one is a migration, not an edit.
- `src/lib/scoring.ts` — weights are exported and asserted in tests. Tune them
  there, not inline.
- `src/lib/matching.ts` — pure functions, no DB access, so they're directly testable.
- `src/lib/services/lead-intake.ts` — the public/private seam. If a public route
  ever needs something that touches stock, it goes here, behind a return type
  that can't carry opportunity data.
- `src/lib/content/` — all editorial copy. Adding an article, SEO page or
  campaign is a data change, not a code change.
- `src/lib/attribution.ts` — UTM/click-ID capture. First touch wins per
  session; it must never throw, because blocked storage is common and a lost
  UTM is much cheaper than a lost lead.
- `src/lib/db.ts` — `addMissingColumns()` runs between the schema block and
  any index over a late-added column. An index declared in the `CREATE TABLE`
  block over a column added later will fail on every existing database.

## Coverage vs stock

`coverage_areas` is the primary matching source: asset type, suburb/area, price
band. It has **no columns** for developer, development name, address, lot
number or source channel, and `tests/coverage.test.ts` asserts they stay
absent. Never add one — the protection is structural, not procedural, and that
is the whole point.

`opportunities` (with the private fields) is optional and secondary, for the
case where a partner has cleared a specific property. Nothing in the platform
requires a row in it.

Matching is band-to-band: investor budget band overlapping coverage price band.
Coverage is recorded per suburb; matches are grouped by (type, region) for
display.

Ranking: a suburb or area the investor typed outranks a scope match, which
outranks nothing. Availability frequency is a **bounded adjustment**
(+4 / 0 / -6), never a multiplier — a multiplier scales with the score and can
swamp a real difference in location fit.

`COVERAGE_REGIONS` in taxonomy carries an explicit `isMetro` flag. Never infer
metro-ness by sniffing a free-text region string; it fails silently.

## The funnel is the point

The public site exists to capture registrations. Every page a visitor can land
on carries the form itself (`InlineForm`), not a link to it — a link to
`/register` is a click some proportion of people don't make.

- `src/lib/funnel.ts` — pure drop-off arithmetic, asserted in tests. A funnel
  report that is quietly wrong sends you off fixing the wrong screen.
- Partial registrations save once a **valid email** exists, never before. The
  form discloses it at the point of collection and the privacy policy covers
  it; do not move the save earlier or remove the notice.
- `promotePartial()` links a completed registration back to its partial, so one
  person is never worked as two leads.
- Landing pages carry a `prefill` so a page that has already established intent
  doesn't ask for it again.

## Revenue model

- `src/lib/revenue.ts` — pure forecasting. Stage probabilities are exported and
  asserted in tests; keep them conservative. A flattering forecast hides a
  shortfall until it is too late to act on.
- Observed conversion is only trusted above a minimum sample
  (`MIN_LEADS_FOR_OBSERVED` / `MIN_DEALS_FOR_OBSERVED` in
  `repositories/deals.ts`). Below it, the stated assumption is used and the UI
  says so.
- Settlement speed is surfaced everywhere a deal or opportunity appears:
  completed stock pays in weeks, off-the-plan pays on completion. Two equal
  commissions are not equally useful.

## Two businesses, one engine

The platform serves commercial investors and house and land buyers. The
difference is a `segment` (`commercial` | `house_land`), never a fork of the
code.

- A lead's segment is **derived from its property type** (`segmentOfType` in
  taxonomy) and stored on `investors.segment`. Never take it from the client.
- **Matching is gated by segment** in `scoreMatch` and `scoreCoverage`. Type is
  only one component of a score, so without the gate a house and land buyer
  clears the threshold on budget and location and is matched to a warehouse.
  `tests/house-land.test.ts` asserts the two never cross-match. Keep it that way.
- `open` (commercial) and `open_residential` are different values on purpose.
- `NEXT_PUBLIC_SITE_SEGMENT=house_land` makes a deployment the house and land
  site: homepage, nav, footer, sitemap and titles follow it, and the commercial
  pages answer 404 (middleware for static pages, route filters for landing pages
  and campaigns). Unset means the commercial site. The value is inlined at build
  time, so each deployment is its own build.
- House and land email copy is separate (`house_land_*` templates) so a first
  home buyer never receives commercial copy.
- `src/lib/calculators/house-land.ts` is the cost calculator's arithmetic, pure
  and asserted in `tests/calculator.test.ts`. It runs in the browser and the
  amounts a visitor types are never sent to the server or to analytics (only
  the coarse budget band, and only if they register). Victorian duty (general,
  PPR concession, first home buyer) is pinned to figures from the SRO's own
  calculator in `tests/calculator.test.ts`, with the date checked in
  `DUTY_SCHEDULE_CHECKED_ON`. When the SRO changes rates, re-run those cases
  and update both together. Never hand-edit a rate without a source.
- Outside the calculator, grants and concessions are described, never
  quantified, and the calculator never includes grants. The figures and
  eligibility change, and a stale number on a page is worse than none.
- The house and land business (EstateMatch Vic) is free for buyers and paid a commission by the
  developer or builder. Every place a buyer asks what it costs (welcome email,
  FAQs, ad pages) says both, and tests assert it. That is a disclosure, not
  marketing: never drop the commission half to make the copy shorter.

## Conventions

- Public copy uses "may", "can", "depending on the property", "investors should
  consider". Never a guarantee, never a comparison claiming one sector is better.
- Illustrative figures must be labelled illustrative and must not come from a
  real property.
- Imagery is abstract SVG, never photography — a photo of a real building can
  identify a development.
- Tap targets are 48px minimum; the qualification form advances on single-select.
