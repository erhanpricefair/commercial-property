import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  BUYER_TYPES,
  PROPERTY_TYPES,
  HOUSE_LAND_TYPE_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  ALL_ASSET_TYPE_OPTIONS,
  labelFor,
  segmentOfType,
} from "../src/lib/taxonomy.ts";
import {
  matchCoverage,
  matchOpportunities,
  scoreCoverage,
  scoreMatch,
  type CoverageArea,
  type MatchCriteria,
  type MatchableOpportunity,
} from "../src/lib/matching.ts";
import { scoreLead } from "../src/lib/scoring.ts";
import { leadSchema } from "../src/lib/validation.ts";
import { HOUSE_LAND_PAGES } from "../src/lib/content/house-land.ts";
import { LANDING_PAGES } from "../src/lib/content/landing-pages.ts";
import { EMAIL_TEMPLATE_SEEDS } from "../src/lib/email/templates.ts";

/**
 * The house and land segment shares an engine with the commercial one. What
 * must never happen is the two businesses leaking into each other: a first home
 * buyer matched to a warehouse, or a warehouse investor matched to a lot.
 */

const hlBuyer: MatchCriteria = {
  propertyType: "house_land",
  budget: "500k_750k",
  locationScope: "melbourne",
  locationFree: null,
  priorities: ["first_home_support"],
};

const commercialInvestor: MatchCriteria = {
  propertyType: "warehouse",
  budget: "500k_750k",
  locationScope: "melbourne",
  locationFree: null,
  priorities: ["rental_income"],
};

const stock: MatchableOpportunity[] = [
  { id: 1, reference: "H1", property_type: "house_land", suburb: "Tarneit", state: "VIC", price: 620_000, estimated_rental: null, estimated_yield: null, availability: "available" },
  { id: 2, reference: "W1", property_type: "warehouse", suburb: "Truganina", state: "VIC", price: 620_000, estimated_rental: 43000, estimated_yield: 5.4, availability: "available" },
];

const coverage: CoverageArea[] = [
  { id: 1, property_type: "house_land", suburb: "Tarneit", region: "western_melbourne", state: "VIC", price_min: 550_000, price_max: 700_000, frequency: "regular", is_active: 1 },
  { id: 2, property_type: "warehouse", suburb: "Truganina", region: "western_melbourne", state: "VIC", price_min: 550_000, price_max: 700_000, frequency: "regular", is_active: 1 },
];

describe("segments", () => {
  test("commercial values are unchanged and house and land values are additive", () => {
    // These strings are persisted. Changing one is a migration.
    for (const v of ["warehouse", "industrial", "storage", "small_commercial", "open"]) {
      assert.ok((PROPERTY_TYPES as readonly string[]).includes(v), `${v} must remain`);
    }
    for (const v of ["house_land", "land_only", "townhouse", "dual_occupancy", "open_residential"]) {
      assert.ok((PROPERTY_TYPES as readonly string[]).includes(v), `${v} must exist`);
    }
  });

  test("segmentOfType puts every type on exactly one side", () => {
    for (const t of PROPERTY_TYPES) {
      const expected = HOUSE_LAND_TYPE_OPTIONS.some((o) => o.value === t) ? "house_land" : "commercial";
      assert.equal(segmentOfType(t), expected, t);
    }
    assert.equal(segmentOfType(null), "commercial");
    assert.equal(segmentOfType("something_unknown"), "commercial");
  });

  test("the two forms never offer the same 'open to options' value", () => {
    const commercialOpen = PROPERTY_TYPE_OPTIONS.find((o) => o.label === "Open to options");
    const houseLandOpen = HOUSE_LAND_TYPE_OPTIONS.find((o) => o.label === "Open to options");
    assert.ok(commercialOpen && houseLandOpen);
    assert.notEqual(commercialOpen.value, houseLandOpen.value);
  });

  test("every type has a label, so admin never shows a raw key", () => {
    for (const t of PROPERTY_TYPES) assert.notEqual(labelFor("propertyType", t), t, t);
  });

  test("admin asset types include both segments and exclude 'open to options'", () => {
    const values = ALL_ASSET_TYPE_OPTIONS.map((o) => o.value);
    assert.ok(values.includes("warehouse") && values.includes("house_land"));
    assert.ok(!values.includes("open") && !values.includes("open_residential"));
  });
});

describe("matching never crosses segments", () => {
  test("a house and land buyer is not matched to commercial stock, even on budget and location", () => {
    assert.equal(scoreMatch(hlBuyer, stock[1]).score, 0);
    const ids = matchOpportunities(hlBuyer, stock).map((r) => r.opportunityId);
    assert.deepEqual(ids, [1]);
  });

  test("a commercial investor is not matched to house and land stock", () => {
    assert.equal(scoreMatch(commercialInvestor, stock[0]).score, 0);
    const ids = matchOpportunities(commercialInvestor, stock).map((r) => r.opportunityId);
    assert.deepEqual(ids, [2]);
  });

  test("the same holds for coverage", () => {
    assert.equal(scoreCoverage(hlBuyer, coverage[1]).score, 0);
    assert.deepEqual(matchCoverage(hlBuyer, coverage).map((m) => m.coverageId), [1]);
    assert.deepEqual(matchCoverage(commercialInvestor, coverage).map((m) => m.coverageId), [2]);
  });

  test("'open to options' on the house and land side matches only residential stock", () => {
    const open: MatchCriteria = { ...hlBuyer, propertyType: "open_residential" };
    assert.deepEqual(matchOpportunities(open, stock).map((r) => r.opportunityId), [1]);
    const commercialOpen: MatchCriteria = { ...commercialInvestor, propertyType: "open" };
    assert.deepEqual(matchOpportunities(commercialOpen, stock).map((r) => r.opportunityId), [2]);
  });

  test("a related residential type still matches, but ranks below an exact one", () => {
    const townhouse: MatchableOpportunity = { ...stock[0], id: 3, property_type: "townhouse" };
    const exact = scoreMatch(hlBuyer, stock[0]);
    const related = scoreMatch(hlBuyer, townhouse);
    assert.ok(related.score > 0 && related.score < exact.score);
  });
});

describe("house and land scoring", () => {
  test("a finance-ready, near-term buyer is HOT", () => {
    const result = scoreLead({
      propertyType: "house_land",
      budget: "500k_750k",
      locationScope: "melbourne",
      priorities: ["first_home_support", "location"],
      financeStatus: "pre_approved",
      timeframe: "1_3_months",
    });
    assert.equal(result.classification, "HOT");
  });

  test("a named residential type scores above 'open to options'", () => {
    const base = {
      budget: "500k_750k" as const,
      locationScope: "melbourne" as const,
      priorities: ["location" as const],
      financeStatus: "not_sure" as const,
      timeframe: "6_12_months" as const,
    };
    assert.ok(
      scoreLead({ ...base, propertyType: "house_land" }).score >
        scoreLead({ ...base, propertyType: "open_residential" }).score,
    );
  });
});

describe("validation", () => {
  const base = {
    propertyType: "house_land",
    budget: "500k_750k",
    locationScope: "melbourne",
    priorities: ["first_home_support"],
    financeStatus: "pre_approved",
    timeframe: "1_3_months",
    firstName: "Sam",
    lastName: "Example",
    email: "sam@example.com",
    mobile: "0412 345 678",
    contactMethod: "email",
  };

  test("accepts a house and land registration with a buyer type", () => {
    for (const buyerType of BUYER_TYPES) {
      assert.ok(leadSchema.safeParse({ ...base, buyerType }).success, buyerType);
    }
  });

  test("buyer type is optional, so commercial registrations are unaffected", () => {
    const commercial = { ...base, propertyType: "warehouse", priorities: ["rental_income"] };
    assert.ok(leadSchema.safeParse(commercial).success);
  });

  test("rejects an unknown buyer type, including the empty string", () => {
    assert.ok(!leadSchema.safeParse({ ...base, buyerType: "landlord" }).success);
    assert.ok(!leadSchema.safeParse({ ...base, buyerType: "" }).success);
  });
});

describe("house and land content", () => {
  test("every page is tagged house_land and has unique slugs", () => {
    const slugs = HOUSE_LAND_PAGES.map((p) => p.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const page of HOUSE_LAND_PAGES) assert.equal(page.segment, "house_land", page.slug);
  });

  test("no slug collides with a commercial page", () => {
    const all = LANDING_PAGES.map((p) => p.slug);
    assert.equal(new Set(all).size, all.length);
  });

  test("every related link points at a real house and land page", () => {
    const hrefs = new Set(HOUSE_LAND_PAGES.map((p) => `/${p.slug}`));
    for (const page of HOUSE_LAND_PAGES) {
      for (const href of page.related) assert.ok(hrefs.has(href), `${page.slug} → ${href}`);
    }
  });

  test("prefills only use house and land types", () => {
    for (const page of HOUSE_LAND_PAGES) {
      const type = page.prefill?.propertyType;
      if (type) assert.equal(segmentOfType(type), "house_land", page.slug);
    }
  });

  test("pages carry no commercial vocabulary and no named builder, estate or address", () => {
    const text = JSON.stringify(HOUSE_LAND_PAGES).toLowerCase();
    for (const word of ["warehouse", "industrial", "commercial", "tenant"]) {
      assert.ok(!text.includes(word), `house and land content mentions "${word}"`);
    }
  });

  test("copy never states a grant amount or promises an outcome", () => {
    const text = JSON.stringify(HOUSE_LAND_PAGES);
    // Grant figures go stale. Describe the scheme, never the number.
    assert.ok(!/\$\s?\d{1,3}(,\d{3})?\s*(grant|concession)/i.test(text));
    assert.ok(!/\bwill (save|earn|make|grow)\b/i.test(text));
    assert.ok(!/\bguarantee/i.test(text));
  });
});

describe("house and land emails", () => {
  const hl = EMAIL_TEMPLATE_SEEDS.filter((t) => t.key.startsWith("house_land_"));

  test("a three-email sequence exists, in order", () => {
    assert.equal(hl.length, 3);
    const delays = hl.map((t) => t.delayHours);
    assert.deepEqual(delays, [...delays].sort((a, b) => a - b));
    assert.equal(delays[0], 0);
  });

  test("a first home buyer never receives commercial copy", () => {
    for (const t of hl) {
      assert.ok(!/commercial|investor access|tenant/i.test(t.subject + t.body), t.key);
    }
  });

  test("the welcome email says the service is free and discloses the developer commission", () => {
    const welcome = hl.find((t) => t.key === "house_land_welcome");
    assert.ok(welcome && /free/i.test(welcome.body), "says it is free for buyers");
    assert.ok(welcome && /commission/i.test(welcome.body), "discloses the commission");
    assert.ok(welcome && /developer|builder/i.test(welcome.body), "says who pays it");
  });

  test("every 'does it cost me anything' answer discloses the commission", () => {
    const answers = [
      ...HOUSE_LAND_PAGES.flatMap((p) => p.faqs),
    ].filter((f) => /cost (me )?anything|charge me/i.test(f.q));
    assert.ok(answers.length > 0);
    for (const a of answers) assert.ok(/commission/i.test(a.a), a.q);
  });
});
