"use client";

import { useMemo, useRef, useState } from "react";
import InlineForm from "@/components/InlineForm";
import {
  BUILD_STAGES,
  DEFAULT_INPUT,
  VIC_FHB_EXEMPT_TO,
  VIC_FHB_REDUCED_TO,
  VIC_PPR_CAP,
  budgetBandFor,
  calculate,
  type BuyerSituation,
  type CalcInput,
} from "@/lib/calculators/house-land";
import { CONVERSION_EVENTS, trackEvent } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";

/**
 * The house and land cost calculator.
 *
 * Everything runs in the visitor's browser. The figures they type are never
 * sent anywhere, not to the server and not to analytics: the only thing that
 * leaves is the coarse budget band, and only if they choose to register.
 */

const aud = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  maximumFractionDigits: 0,
});

type Field = {
  key: keyof Pick<
    CalcInput,
    "landPrice" | "buildPrice" | "extras" | "otherCosts" | "deposit" | "currentRentPerWeek"
  >;
  label: string;
  hint: string;
};

const MONEY_FIELDS: Field[] = [
  { key: "landPrice", label: "Land price", hint: "The price of the block" },
  { key: "buildPrice", label: "Build price", hint: "The price in your building contract" },
  {
    key: "extras",
    label: "Extras and site costs",
    hint: "Landscaping, fencing, floor coverings and anything outside the base price",
  },
  {
    key: "otherCosts",
    label: "Other costs",
    hint: "Conveyancing, loan fees, inspections and similar",
  },
  { key: "deposit", label: "Deposit toward the land and build", hint: "What you'd put in as a deposit" },
  {
    key: "currentRentPerWeek",
    label: "Rent you pay now, per week",
    hint: "Used to show the cost of waiting while the home is built",
  },
];

const SITUATIONS: { value: BuyerSituation; label: string; note: string }[] = [
  {
    value: "investor",
    label: "Investing",
    note: "General rates. No concession applies when you won't live in the home.",
  },
  {
    value: "home",
    label: "My home",
    note: `The principal place of residence concession may apply if the land is worth up to ${aud.format(VIC_PPR_CAP)}. You generally need to move in by the earlier of 12 months after the occupancy certificate or 36 months after settlement.`,
  },
  {
    value: "first_home",
    label: "First home",
    note: `First home buyers may pay no duty on land up to ${aud.format(VIC_FHB_EXEMPT_TO)}, and reduced duty up to ${aud.format(VIC_FHB_REDUCED_TO)}. Eligibility conditions apply, including never having owned and lived in a home in Australia and moving in on time.`,
  },
];

/** "$1,234" or "1234" → 1234. Anything unparseable is 0, never NaN. */
function parseMoney(raw: string): number {
  const n = Number(raw.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export default function HouseLandCalculator() {
  const [raw, setRaw] = useState<Record<string, string>>({
    landPrice: String(DEFAULT_INPUT.landPrice),
    buildPrice: String(DEFAULT_INPUT.buildPrice),
    extras: String(DEFAULT_INPUT.extras),
    otherCosts: String(DEFAULT_INPUT.otherCosts),
    deposit: String(DEFAULT_INPUT.deposit),
    currentRentPerWeek: String(DEFAULT_INPUT.currentRentPerWeek),
    interestRate: String(DEFAULT_INPUT.interestRate),
    buildMonths: String(DEFAULT_INPUT.buildMonths),
    loanTermYears: String(DEFAULT_INPUT.loanTermYears),
    dutyOverride: "",
  });
  const [situation, setSituation] = useState<BuyerSituation>("investor");
  const [formBand, setFormBand] = useState<ReturnType<typeof budgetBandFor> | null>(null);
  const usedRef = useRef(false);

  const input: CalcInput = useMemo(
    () => ({
      landPrice: parseMoney(raw.landPrice),
      buildPrice: parseMoney(raw.buildPrice),
      extras: parseMoney(raw.extras),
      otherCosts: parseMoney(raw.otherCosts),
      deposit: parseMoney(raw.deposit),
      interestRate: parseMoney(raw.interestRate),
      loanTermYears: parseMoney(raw.loanTermYears) || DEFAULT_INPUT.loanTermYears,
      buildMonths: parseMoney(raw.buildMonths) || DEFAULT_INPUT.buildMonths,
      currentRentPerWeek: parseMoney(raw.currentRentPerWeek),
      dutyOverride: raw.dutyOverride.trim() === "" ? null : parseMoney(raw.dutyOverride),
      buyerSituation: situation,
    }),
    [raw, situation],
  );
  const result = useMemo(() => calculate(input), [input]);

  function markUsed() {
    if (!usedRef.current) {
      usedRef.current = true;
      captureAttribution();
      trackEvent(CONVERSION_EVENTS.calculatorUsed);
    }
  }

  function chooseSituation(next: BuyerSituation) {
    markUsed();
    setSituation(next);
  }

  function update(key: string, value: string) {
    if (!usedRef.current) {
      usedRef.current = true;
      captureAttribution();
      // No amounts: this records that the tool was used, nothing about the person.
      trackEvent(CONVERSION_EVENTS.calculatorUsed);
    }
    setRaw((prev) => ({ ...prev, [key]: value }));
  }

  function openForm() {
    // Snapshot the band when they ask, so the form doesn't remount and lose
    // their answers if they go back and nudge a figure.
    const band = budgetBandFor(result.propertyCost);
    setFormBand(band);
    trackEvent(CONVERSION_EVENTS.calculatorCta, { budget: band });
    window.setTimeout(
      () => document.getElementById("register")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      60,
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
      {/* ---------- Inputs ---------- */}
      <form
        className="card space-y-5"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Your figures"
        noValidate
      >
        <div>
          <h2 className="font-display text-display-sm text-ink-900">Your figures</h2>
          <p className="mt-1.5 text-sm text-ink-500">
            The starting figures are illustrative examples, not a real property. Replace them with
            your own.
          </p>
        </div>

        <fieldset>
          <legend className="field-label">Who is buying?</legend>
          <div className="grid grid-cols-3 gap-2">
            {SITUATIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => chooseSituation(option.value)}
                aria-pressed={situation === option.value}
                className={`btn min-h-[3rem] w-full border px-2 text-sm ${
                  situation === option.value
                    ? "border-ink-900 bg-ink-900 text-canvas"
                    : "border-ink-200 bg-canvas-raised text-ink-700 hover:border-ink-300"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-ink-500">
            {SITUATIONS.find((o) => o.value === situation)?.note}
          </p>
        </fieldset>

        {MONEY_FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={`calc-${f.key}`} className="field-label">
              {f.label}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400">
                $
              </span>
              <input
                id={`calc-${f.key}`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                className="field-input pl-8"
                value={raw[f.key]}
                onChange={(e) => update(f.key, e.target.value)}
                aria-describedby={`calc-${f.key}-hint`}
              />
            </div>
            <p id={`calc-${f.key}-hint`} className="mt-1.5 text-xs text-ink-400">
              {f.hint}
            </p>
          </div>
        ))}

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="calc-rate" className="field-label">Rate %</label>
            <input
              id="calc-rate"
              type="text"
              inputMode="decimal"
              className="field-input"
              value={raw.interestRate}
              onChange={(e) => update("interestRate", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="calc-months" className="field-label">Build (months)</label>
            <input
              id="calc-months"
              type="text"
              inputMode="numeric"
              className="field-input"
              value={raw.buildMonths}
              onChange={(e) => update("buildMonths", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="calc-term" className="field-label">Loan (years)</label>
            <input
              id="calc-term"
              type="text"
              inputMode="numeric"
              className="field-input"
              value={raw.loanTermYears}
              onChange={(e) => update("loanTermYears", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="calc-duty" className="field-label">
            Stamp duty <span className="font-normal text-ink-400">(optional)</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400">
              $
            </span>
            <input
              id="calc-duty"
              type="text"
              inputMode="numeric"
              className="field-input pl-8"
              placeholder={String(result.duty)}
              value={raw.dutyOverride}
              onChange={(e) => update("dutyOverride", e.target.value)}
              aria-describedby="calc-duty-hint"
            />
          </div>
          <p id="calc-duty-hint" className="mt-1.5 text-xs text-ink-400">
            Left blank, we estimate Victorian duty on the land only, using the State Revenue
            Office&rsquo;s rates for the option you chose above. If your conveyancer has given you a
            figure, enter it here instead.
          </p>
        </div>
      </form>

      {/* ---------- Results ---------- */}
      <div className="space-y-6 lg:sticky lg:top-28 lg:h-fit">
        <section className="card" aria-live="polite" aria-label="Your estimate">
          <p className="eyebrow">Estimate</p>
          <p className="mt-3 font-display text-display-md text-ink-900">
            {aud.format(result.totalCost)}
          </p>
          <p className="text-sm text-ink-500">estimated total cost, including duty and other costs</p>

          <dl className="mt-6 divide-y divide-ink-100 text-sm">
            <Row label="Land, build and extras" value={aud.format(result.propertyCost)} />
            <Row
              label={result.dutyIsOverride ? "Stamp duty (your figure)" : "Stamp duty (estimate)"}
              value={aud.format(result.duty)}
            />
            <Row label="Other costs" value={aud.format(input.otherCosts)} />
            <Row label="Cash you'd need in total" value={aud.format(result.cashNeeded)} strong />
            <Row label="Estimated loan" value={aud.format(result.loanAmount)} strong />
            <Row
              label="Loan as a share of land and build"
              value={`${Math.round(result.lvr * 100)}%`}
            />
            <Row
              label="Estimated repayment once built"
              value={`${aud.format(result.monthlyRepayment)} / month`}
            />
          </dl>

          {result.warnings.length > 0 && (
            <ul className="mt-5 space-y-2" role="list">
              {result.warnings.map((w) => (
                <li
                  key={w}
                  className="rounded-xl border border-brass-200 bg-canvas-sunken px-4 py-3 text-sm leading-relaxed text-ink-700"
                >
                  {w}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <p className="eyebrow">While it&rsquo;s being built</p>
          <dl className="mt-4 divide-y divide-ink-100 text-sm">
            <Row label="Estimated loan interest during the build" value={aud.format(result.interestDuringBuild)} />
            <Row label="Rent over the same months" value={aud.format(result.rentDuringBuild)} />
            <Row label="Estimated cost of waiting" value={aud.format(result.costOfWaiting)} strong />
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-ink-500">
            Interest assumes your land loan runs for the whole build and each construction payment is
            drawn in turn. Stages and timing vary by builder and lender.
          </p>

          <details className="mt-4 text-sm">
            <summary className="cursor-pointer font-semibold text-ink-800">
              Show the illustrative payment stages
            </summary>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-ink-400">
                <tr>
                  <th className="py-1.5 font-semibold">Stage</th>
                  <th className="py-1.5 text-right font-semibold">Payment</th>
                  <th className="py-1.5 text-right font-semibold">Drawn so far</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {result.stages.map((s, i) => (
                  <tr key={s.key}>
                    <td className="py-2 text-ink-700">
                      {s.label}{" "}
                      <span className="text-ink-400">({Math.round(BUILD_STAGES[i].share * 100)}%)</span>
                    </td>
                    <td className="py-2 text-right text-ink-700">{aud.format(s.amount)}</td>
                    <td className="py-2 text-right text-ink-500">{aud.format(s.drawnToDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </section>

        <p className="text-xs leading-relaxed text-ink-500">
          This is a general estimate from the figures you entered. It is not a loan approval, a
          quote or advice. Duty assumes Victorian property bought under separate land and build
          contracts and that you meet the conditions for the option you chose. It does not include
          grants, mortgage insurance, ongoing costs or changes in interest rates. Confirm your duty
          with the State Revenue Office or your conveyancer and speak to a licensed broker or
          adviser.
        </p>

        {/* ---------- Turn the numbers into a registration ---------- */}
        {formBand ? (
          <InlineForm
            source="calculator"
            segment="house_land"
            prefill={{ propertyType: "house_land", buyerType: undefined, budget: formBand }}
            heading="See what may suit these numbers"
            subheading="We've filled in your budget. A few more taps, then your details."
          />
        ) : (
          <div className="card text-center">
            <p className="font-display text-display-sm text-ink-900">Want to see what may suit?</p>
            <p className="mt-2 text-sm text-ink-500">
              We&rsquo;ll use your budget to look at house and land options that may fit. No
              obligation to buy.
            </p>
            <button type="button" onClick={openForm} className="btn-primary mt-5 w-full sm:w-auto">
              See what may suit this budget
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-ink-600">{label}</dt>
      <dd className={strong ? "font-semibold text-ink-900" : "text-ink-800"}>{value}</dd>
    </div>
  );
}
