import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  BUILD_STAGES,
  DEFAULT_INPUT,
  DUTY_SCHEDULE_CHECKED_ON,
  VIC_GENERAL_DUTY,
  budgetBandFor,
  calculate,
  generalDuty,
  monthlyRepayment,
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

describe("stamp duty schedule", () => {
  test("is continuous at each band boundary below the flat-rate band", () => {
    // A discontinuity inside the graduated bands would mean a typo in the table.
    assert.equal(generalDuty(25_000), 350);
    assert.equal(generalDuty(130_000), 2_870);
    assert.equal(generalDuty(130_001), 2_870); // 6% of $1 rounds away
  });

  test("worked examples", () => {
    assert.equal(generalDuty(0), 0);
    assert.equal(generalDuty(380_000), 2_870 + 250_000 * 0.06);
    assert.equal(generalDuty(960_000), 2_870 + 830_000 * 0.06);
    assert.equal(generalDuty(960_001), Math.round(960_001 * 0.055));
  });

  test("never negative or NaN, and rises with value inside the graduated bands", () => {
    for (const bad of [-5, Number.NaN, Number.POSITIVE_INFINITY]) assert.equal(generalDuty(bad), 0);
    let previous = 0;
    for (let v = 10_000; v <= 960_000; v += 10_000) {
      const d = generalDuty(v);
      assert.ok(d >= previous, `duty fell at ${v}`);
      previous = d;
    }
  });

  test("the schedule is flagged as unchecked until someone verifies it", () => {
    // This test exists to make the caveat impossible to forget. When the
    // schedule has been compared with the State Revenue Office, set
    // DUTY_SCHEDULE_CHECKED_ON to the date and delete this test.
    assert.equal(DUTY_SCHEDULE_CHECKED_ON, null);
    assert.ok(VIC_GENERAL_DUTY.length > 0);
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
