import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  BUILD_STAGES,
  DEFAULT_INPUT,
  DUTY_SCHEDULE_CHECKED_ON,
  budgetBandFor,
  calculate,
  generalDuty,
  monthlyRepayment,
  vicDuty,
  type BuyerSituation,
  type CalcInput,
} from "../src/lib/calculators/house-land.ts";
import { BUDGETS } from "../src/lib/taxonomy.ts";

/**
 * The calculator is a lead magnet, but it is also the number a first home buyer
 * uses to decide what they can afford. A quietly wrong calculator is worse than
 * none, so everything here is asserted against hand-worked figures.
 */

const near = (actual: number, expected: number, tolerance = 1) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ~${expected}, got ${actual}`);

/**
 * Every figure below was produced by the State Revenue Office's own calculator
 * (e-business.sro.vic.gov.au/calculators/land-transfer-duty) on 28 November
 * 2026, contract date 28/11/2026, vacant land, residential, not foreign, not
 * regional commercial. "home" answered PPR yes / first home no; "first_home"
 * answered both yes; "investor" answered PPR no.
 *
 * If the SRO changes its rates these will fail, which is the point: re-run the
 * SRO calculator, update the figures and DUTY_SCHEDULE_CHECKED_ON together.
 */
const SRO_FIXTURES: [BuyerSituation, number, number][] = [
  ["investor", 380_000, 17_870],
  ["investor", 960_000, 52_670],
  ["investor", 960_001, 52_800],
  ["investor", 2_500_000, 142_500],
  ["home", 380_000, 15_370],
  ["home", 380_005, 15_370],
  ["home", 440_000, 18_370],
  ["home", 500_000, 21_970],
  ["home", 550_000, 24_970],
  ["home", 550_001, 28_070],
  ["first_home", 380_000, 0],
  ["first_home", 600_000, 0],
  ["first_home", 600_001, 0],
  ["first_home", 650_000, 11_356],
  ["first_home", 700_000, 24_713],
  ["first_home", 749_999, 40_069],
  ["first_home", 750_000, 40_070],
  ["first_home", 760_000, 40_670],
];

describe("stamp duty matches the State Revenue Office calculator", () => {
  for (const [situation, value, expected] of SRO_FIXTURES) {
    test(`${situation} at ${value} gives ${expected}`, () => {
      assert.equal(vicDuty(value, situation), expected);
    });
  }

  test("the SRO's published worked examples (PPR concession page)", () => {
    assert.equal(generalDuty(400_000), 19_070);
    assert.equal(vicDuty(400_000, "home"), 16_370);
    assert.equal(generalDuty(550_000), 28_070);
    assert.equal(vicDuty(550_000, "home"), 24_970);
  });

  test("the schedule records when it was last checked", () => {
    assert.ok(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(DUTY_SCHEDULE_CHECKED_ON));
  });

  test("a concession never costs more than general duty", () => {
    for (let v = 10_000; v <= 1_000_000; v += 5_000) {
      const general = vicDuty(v, "investor");
      assert.ok(vicDuty(v, "home") <= general, `home above general at ${v}`);
      assert.ok(vicDuty(v, "first_home") <= general, `first home above general at ${v}`);
    }
  });

  test("never negative or NaN", () => {
    for (const bad of [-5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.equal(generalDuty(bad), 0);
      assert.equal(vicDuty(bad, "first_home"), 0);
    }
  });

  test("calculate() uses the buyer's situation, and falls back to no concession", () => {
    assert.equal(calculate({ ...DEFAULT_INPUT, buyerSituation: "first_home" }).duty, 0);
    assert.equal(calculate({ ...DEFAULT_INPUT, buyerSituation: "home" }).duty, 15_370);
    assert.equal(calculate({ ...DEFAULT_INPUT, buyerSituation: "investor" }).duty, 17_870);
    assert.equal(
      calculate({ ...DEFAULT_INPUT, buyerSituation: "nonsense" as BuyerSituation }).duty,
      17_870,
    );
  });
});

describe("construction stages", () => {
  test("shares sum to exactly 100%", () => {
    near(BUILD_STAGES.reduce((a, s) => a + s.share, 0), 1, 1e-9);
  });
});

describe("repayments", () => {
  test("matches a standard amortisation figure", () => {
    assert.equal(monthlyRepayment(400_000, 6, 30), 2_398);
  });
  test("zero rate is straight-line, and zero principal is zero", () => {
    assert.equal(monthlyRepayment(360_000, 0, 30), 1_000);
    assert.equal(monthlyRepayment(0, 6, 30), 0);
  });
});

describe("calculate", () => {
  const r = calculate(DEFAULT_INPUT);

  test("totals", () => {
    assert.equal(r.duty, 17_870);
    assert.equal(r.propertyCost, 700_000);
    assert.equal(r.totalCost, 721_870);
  });

  test("the loan covers land and build only; duty, extras and fees are cash", () => {
    assert.equal(r.loanAmount, 600_000);
    assert.equal(r.cashNeeded, 70_000 + 17_870 + 30_000 + 4_000);
  });

  test("flags mortgage insurance above 80% and states what it leaves out", () => {
    near(r.lvr, 600_000 / 670_000, 1e-9);
    assert.ok(r.lmiLikely);
    assert.ok(r.warnings.some((w) => /mortgage insurance/i.test(w)));
  });

  test("staged interest and rent match hand-worked figures", () => {
    // Land loan 310,000 for 9 months at 6.2%, plus each stage for 1.5 months.
    near(r.interestDuringBuild, 21_832, 2);
    near(r.rentDuringBuild, 19_500, 1);
    assert.equal(r.costOfWaiting, r.interestDuringBuild + r.rentDuringBuild);
  });

  test("stages add up to the construction loan", () => {
    const total = r.stages.reduce((a, s) => a + s.amount, 0);
    near(total, 290_000, BUILD_STAGES.length);
    assert.equal(r.stages.at(-1)?.drawnToDate, total);
  });

  test("no flag at or below 80%", () => {
    const safe = calculate({ ...DEFAULT_INPUT, deposit: 140_000 });
    assert.ok(!safe.lmiLikely);
    assert.ok(!safe.warnings.some((w) => /mortgage insurance/i.test(w)));
  });

  test("a deposit bigger than the land is applied to the build next", () => {
    const big = calculate({ ...DEFAULT_INPUT, deposit: 400_000 });
    assert.equal(big.loanAmount, 270_000);
    // No land loan, so interest is only on construction draws.
    assert.ok(big.interestDuringBuild < r.interestDuringBuild / 2);
  });

  test("a buyer-supplied duty figure replaces the schedule and is reported as such", () => {
    const o = calculate({ ...DEFAULT_INPUT, dutyOverride: 5_000 });
    assert.equal(o.duty, 5_000);
    assert.ok(o.dutyIsOverride);
    assert.equal(o.totalCost, 721_870 - 17_870 + 5_000);
    assert.ok(!r.dutyIsOverride);
  });

  test("a larger deposit never raises the loan, interest or repayment", () => {
    let prev = calculate({ ...DEFAULT_INPUT, deposit: 0 });
    for (let d = 20_000; d <= 700_000; d += 20_000) {
      const next = calculate({ ...DEFAULT_INPUT, deposit: d });
      assert.ok(next.loanAmount <= prev.loanAmount, `loan rose at ${d}`);
      assert.ok(next.interestDuringBuild <= prev.interestDuringBuild + 1, `interest rose at ${d}`);
      assert.ok(next.monthlyRepayment <= prev.monthlyRepayment, `repayment rose at ${d}`);
      prev = next;
    }
  });

  test("garbage input produces no NaN or negative money", () => {
    const junk = {
      landPrice: Number.NaN,
      buildPrice: -1,
      extras: Number.POSITIVE_INFINITY,
      otherCosts: -50,
      deposit: Number.NaN,
      interestRate: Number.NaN,
      loanTermYears: 0,
      buildMonths: 0,
      currentRentPerWeek: -3,
      dutyOverride: Number.NaN,
    } as CalcInput;
    const out = calculate(junk);
    for (const [key, value] of Object.entries(out)) {
      if (typeof value === "number") {
        assert.ok(Number.isFinite(value) && value >= 0, `${key} = ${value}`);
      }
    }
  });
});

describe("budget band", () => {
  test("uses the platform's shared bands, with the edges in the right place", () => {
    assert.equal(budgetBandFor(299_999), "under_300k");
    assert.equal(budgetBandFor(300_000), "300k_500k");
    assert.equal(budgetBandFor(499_999), "300k_500k");
    assert.equal(budgetBandFor(500_000), "500k_750k");
    assert.equal(budgetBandFor(750_000), "750k_1m");
    assert.equal(budgetBandFor(1_000_000), "1m_plus");
  });

  test("always returns a band the registration form accepts", () => {
    for (const v of [0, 1, 250_000, 640_000, 1_500_000]) {
      assert.ok((BUDGETS as readonly string[]).includes(budgetBandFor(v)));
    }
  });
});
