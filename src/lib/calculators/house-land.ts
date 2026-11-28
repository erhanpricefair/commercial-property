/**
 * House and land cost calculator — pure arithmetic, no React, no DB.
 *
 * Kept pure for the same reason matching and revenue are: a calculator that is
 * quietly wrong sends a first home buyer into a purchase they cannot afford,
 * and the only defence is that every number here is asserted in tests.
 *
 * What this deliberately does NOT do:
 *   - quantify grants or concessions. The figures and eligibility change; the
 *     calculator shows duty before any concession and says so.
 *   - give a loan approval, a rate or a repayment someone can rely on. Every
 *     output is an estimate from the inputs the buyer typed.
 */

/* ------------------------------------------------------------------ */
/* Stamp duty                                                          */
/* ------------------------------------------------------------------ */

/**
 * Victorian land transfer duty, checked against the State Revenue Office.
 *
 * Sources (checked on DUTY_SCHEDULE_CHECKED_ON):
 *   - General rates (non-PPR), contracts on or after 1 July 2021:
 *     sro.vic.gov.au/about-us/rates-and-statistics/current-rates/
 *       land-transfer-duty-non-principal-place-residence-current-rates
 *   - PPR concession rates (up to $550,000):
 *     .../land-transfer-duty-principal-place-residence-current-rates
 *   - PPR concession on vacant land, land value only:
 *     sro.vic.gov.au/buying-property/land-transfer-stamp-duty/
 *       concessions-exemptions-and-waivers/principal-place-residence-duty-concession
 *   - First home buyer exemption (to $600,000) and reduction (to $750,000),
 *     vacant land assessed on the land only:
 *     .../concessions-exemptions-and-waivers/first-home-buyers/
 *       first-home-buyer-duty-exemption-or-concession
 *
 * The first home buyer reduction between $600,000 and $750,000 is not
 * published as a formula. It was derived from the SRO's own calculator
 * (e-business.sro.vic.gov.au/calculators/land-transfer-duty) and every figure
 * it produced is pinned in tests/calculator.test.ts. The SRO rounds down to
 * the whole dollar, and so does this.
 *
 * Rates change. When the SRO updates them, re-run those fixtures and update
 * the date below.
 */
export const DUTY_SCHEDULE_CHECKED_ON = "2026-11-28";

export type DutyBand = {
  /** Applies to values above this amount. */
  over: number;
  /** Fixed amount at the bottom of the band. */
  base: number;
  /** Marginal rate on the amount above `over`. */
  rate: number;
  /** When true, `rate` applies to the whole value, not the excess. */
  flatOnTotal?: boolean;
};

export const VIC_GENERAL_DUTY: DutyBand[] = [
  { over: 0, base: 0, rate: 0.014 },
  { over: 25_000, base: 350, rate: 0.024 },
  { over: 130_000, base: 2_870, rate: 0.06 },
  { over: 960_000, base: 0, rate: 0.055, flatOnTotal: true },
  // Premium rate from 1 July 2021.
  { over: 2_000_000, base: 110_000, rate: 0.065 },
];

/** Principal place of residence concession. Only applies up to the cap. */
export const VIC_PPR_DUTY: DutyBand[] = [
  { over: 0, base: 0, rate: 0.014 },
  { over: 25_000, base: 350, rate: 0.024 },
  { over: 130_000, base: 2_870, rate: 0.05 },
  { over: 440_000, base: 18_370, rate: 0.06 },
];
export const VIC_PPR_CAP = 550_000;

export const VIC_FHB_EXEMPT_TO = 600_000;
export const VIC_FHB_REDUCED_TO = 750_000;

/**
 * Whose purchase this is, which decides the duty schedule. Defaults to the
 * one with no concession: overstating duty is a nuisance, understating it can
 * leave a buyer short at settlement.
 */
export const BUYER_SITUATIONS = ["investor", "home", "first_home"] as const;
export type BuyerSituation = (typeof BUYER_SITUATIONS)[number];

function applySchedule(value: number, schedule: DutyBand[]): number {
  let band = schedule[0];
  for (const b of schedule) {
    if (value > b.over) band = b;
  }
  return band.flatOnTotal ? value * band.rate : band.base + (value - band.over) * band.rate;
}

/** Duty on a dutiable value at general rates, no concession. Rounded down, as the SRO does. */
export function generalDuty(value: number, schedule: DutyBand[] = VIC_GENERAL_DUTY): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(applySchedule(value, schedule));
}

/**
 * Duty for a buyer's situation. For a house and land purchase under split
 * contracts, `value` is the land price: the SRO assesses vacant land on the
 * land only, for both the PPR concession and the first home buyer benefit.
 *
 * Eligibility (moving in on time, never having owned a home, and so on) is
 * the buyer's to confirm; the page says so next to the choice.
 */
export function vicDuty(value: number, situation: BuyerSituation = "investor"): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const general = applySchedule(value, VIC_GENERAL_DUTY);

  if (situation === "first_home") {
    if (value <= VIC_FHB_EXEMPT_TO) return 0;
    if (value < VIC_FHB_REDUCED_TO) {
      const share = (value - VIC_FHB_EXEMPT_TO) / (VIC_FHB_REDUCED_TO - VIC_FHB_EXEMPT_TO);
      return Math.floor(general * share);
    }
    return Math.floor(general);
  }

  if (situation === "home" && value <= VIC_PPR_CAP) {
    return Math.floor(applySchedule(value, VIC_PPR_DUTY));
  }

  return Math.floor(general);
}

/* ------------------------------------------------------------------ */
/* Construction stages                                                 */
/* ------------------------------------------------------------------ */

/**
 * A typical progress-payment split. Builders and lenders differ, so this is
 * labelled illustrative everywhere it is shown. Must sum to 1 (asserted).
 */
export const BUILD_STAGES = [
  { key: "deposit", label: "Deposit", share: 0.05 },
  { key: "base", label: "Base", share: 0.15 },
  { key: "frame", label: "Frame", share: 0.2 },
  { key: "lockup", label: "Lock-up", share: 0.3 },
  { key: "fixing", label: "Fixing", share: 0.25 },
  { key: "completion", label: "Completion", share: 0.05 },
] as const;

/** Above this loan-to-value ratio lenders commonly charge mortgage insurance. */
export const LMI_LVR_THRESHOLD = 0.8;

/* ------------------------------------------------------------------ */
/* Calculation                                                         */
/* ------------------------------------------------------------------ */

export type CalcInput = {
  landPrice: number;
  buildPrice: number;
  /** Site costs, landscaping, fencing, floor coverings etc. outside the base price. */
  extras: number;
  /** Conveyancing, loan fees, inspections and similar. */
  otherCosts: number;
  deposit: number;
  /** Annual interest rate as a percentage, e.g. 6.2. */
  interestRate: number;
  loanTermYears: number;
  buildMonths: number;
  /** What the buyer pays in rent each week while the home is built. */
  currentRentPerWeek: number;
  /** Decides the duty schedule. Anything unrecognised is treated as "investor". */
  buyerSituation?: BuyerSituation;
  /** If set, replaces the calculated duty. */
  dutyOverride?: number | null;
};

export type CalcResult = {
  /** Duty actually used, and whether it came from the buyer. */
  duty: number;
  dutyIsOverride: boolean;
  /** Land + build + extras. */
  propertyCost: number;
  /** Property cost + duty + other costs. */
  totalCost: number;
  /**
   * Total cash the buyer needs: the deposit plus everything a lender does not
   * normally fund (duty, extras, other costs).
   */
  cashNeeded: number;
  /** Loan against the land and build contract only. */
  loanAmount: number;
  /** Loan as a share of the land + build contract value, 0–1. */
  lvr: number;
  lmiLikely: boolean;
  /** Interest across the build, land loan plus staged construction draws. */
  interestDuringBuild: number;
  /** Rent paid over the build period. */
  rentDuringBuild: number;
  /** Total of interest and rent while building: the cost of the wait. */
  costOfWaiting: number;
  /** Monthly principal-and-interest repayment on the full loan at completion. */
  monthlyRepayment: number;
  stages: { key: string; label: string; amount: number; drawnToDate: number }[];
  warnings: string[];
};

const round = (n: number) => Math.round(n);

const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** Standard amortising P&I repayment. Zero rate degrades to straight-line. */
export function monthlyRepayment(principal: number, annualRatePct: number, years: number): number {
  const p = clean(principal);
  const n = Math.max(1, Math.round(clean(years) * 12));
  const r = clean(annualRatePct) / 100 / 12;
  if (p === 0) return 0;
  if (r === 0) return round(p / n);
  return round((p * r) / (1 - Math.pow(1 + r, -n)));
}

export function calculate(input: CalcInput): CalcResult {
  const land = clean(input.landPrice);
  const build = clean(input.buildPrice);
  const extras = clean(input.extras);
  const other = clean(input.otherCosts);
  const deposit = clean(input.deposit);
  const months = Math.max(1, clean(input.buildMonths));
  const monthlyRate = clean(input.interestRate) / 100 / 12;

  const override =
    input.dutyOverride != null && Number.isFinite(input.dutyOverride) && input.dutyOverride >= 0
      ? round(input.dutyOverride)
      : null;
  // Under a split contract duty is charged on the land, not the finished home.
  const situation: BuyerSituation = (BUYER_SITUATIONS as readonly string[]).includes(
    input.buyerSituation ?? "",
  )
    ? (input.buyerSituation as BuyerSituation)
    : "investor";
  const duty = override ?? vicDuty(land, situation);

  const propertyCost = land + build + extras;
  const totalCost = propertyCost + duty + other;

  // A lender lends against the land and the build contract. Duty, extras and
  // fees are paid from the buyer's own cash.
  const contractValue = land + build;
  const depositUsed = Math.min(deposit, contractValue);
  const loanAmount = Math.max(0, contractValue - depositUsed);
  const lvr = contractValue > 0 ? loanAmount / contractValue : 0;
  const cashNeeded = depositUsed + duty + extras + other;

  // The deposit is applied to the land first (it settles first), the remainder
  // to the build, so only the rest sits on the loan.
  const landLoan = Math.max(0, land - deposit);
  const depositLeft = Math.max(0, deposit - land);
  const buildLoanCap = Math.max(0, build - depositLeft);

  const perStageMonths = months / BUILD_STAGES.length;
  let drawn = 0;
  let interestDuringBuild = 0;
  const stages = BUILD_STAGES.map((s) => {
    const amount = round(buildLoanCap * s.share);
    drawn += amount;
    return { key: s.key as string, label: s.label as string, amount, drawnToDate: drawn };
  });

  // Interest is charged monthly on what has been drawn so far; the land loan
  // runs for the whole build, each construction stage from when it is drawn.
  interestDuringBuild += landLoan * monthlyRate * months;
  let cumulative = 0;
  for (const s of BUILD_STAGES) {
    cumulative += buildLoanCap * s.share;
    interestDuringBuild += cumulative * monthlyRate * perStageMonths;
  }
  interestDuringBuild = round(interestDuringBuild);

  const rentDuringBuild = round(clean(input.currentRentPerWeek) * (52 / 12) * months);

  const warnings: string[] = [];
  if (lvr > LMI_LVR_THRESHOLD) {
    warnings.push(
      "Your loan is more than 80% of the land and build price. Lenders commonly charge mortgage insurance above that level, which this estimate does not include.",
    );
  }
  if (deposit >= contractValue && contractValue > 0) {
    warnings.push("Your deposit covers the land and build, so no loan is needed in this estimate.");
  }

  return {
    duty,
    dutyIsOverride: override !== null,
    propertyCost: round(propertyCost),
    totalCost: round(totalCost),
    cashNeeded: round(cashNeeded),
    loanAmount: round(loanAmount),
    lvr,
    lmiLikely: lvr > LMI_LVR_THRESHOLD,
    interestDuringBuild,
    rentDuringBuild,
    costOfWaiting: interestDuringBuild + rentDuringBuild,
    monthlyRepayment: monthlyRepayment(loanAmount, input.interestRate, input.loanTermYears),
    stages,
    warnings,
  };
}

/**
 * Maps a total cost to the registration form's budget band, so the form can be
 * pre-answered from the calculator. Bands are the platform's shared ones.
 */
export function budgetBandFor(totalCost: number): "under_300k" | "300k_500k" | "500k_750k" | "750k_1m" | "1m_plus" {
  if (totalCost < 300_000) return "under_300k";
  if (totalCost < 500_000) return "300k_500k";
  if (totalCost < 750_000) return "500k_750k";
  if (totalCost < 1_000_000) return "750k_1m";
  return "1m_plus";
}

export const DEFAULT_INPUT: CalcInput = {
  landPrice: 380_000,
  buildPrice: 290_000,
  extras: 30_000,
  otherCosts: 4_000,
  deposit: 70_000,
  interestRate: 6.2,
  loanTermYears: 30,
  buildMonths: 9,
  currentRentPerWeek: 500,
  buyerSituation: "investor",
  dutyOverride: null,
};
