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
 * GENERAL (no concession) residential land transfer duty, Victoria.
 *
 * UNVERIFIED: written from memory of a previously published schedule and NOT
 * checked against the State Revenue Office when this was added (the build
 * environment could not reach it). Rates change. Before relying on this
 * publicly, compare it with the current SRO schedule and update
 * `DUTY_SCHEDULE_CHECKED_ON`. The calculator also lets the buyer override the
 * figure, so a stale schedule can't trap anyone.
 */
export const DUTY_SCHEDULE_CHECKED_ON: string | null = null;

export type DutyBand = {
  /** Applies to values above this amount (exclusive of the previous band). */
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
];

/** Duty on a dutiable value, before any concession or exemption. */
export function generalDuty(value: number, schedule: DutyBand[] = VIC_GENERAL_DUTY): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  let band = schedule[0];
  for (const b of schedule) {
    if (value > b.over) band = b;
  }
  const duty = band.flatOnTotal ? value * band.rate : band.base + (value - band.over) * band.rate;
  return Math.round(duty);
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
  const duty = override ?? generalDuty(land);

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
  dutyOverride: null,
};
