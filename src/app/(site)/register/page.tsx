import type { Metadata } from "next";
import InvestorForm from "@/components/InvestorForm";
import { CheckList, Disclaimer } from "@/components/ui";
import { SEGMENT, SEGMENT_COPY } from "@/lib/site";

const HL = SEGMENT === "house_land";

const TITLE = HL
  ? "Register Your Interest | House and Land"
  : "Register for Investor Access | Commercial Property Opportunities";
const DESCRIPTION = HL
  ? "Tell us your budget, area and timing. We'll identify house and land options that may suit you. No obligation to buy."
  : "Tell us your budget, location and property type. We'll identify commercial property investment opportunities that may suit your criteria. No obligation to purchase.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/register" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/register",
  },
};

export default function RegisterPage() {
  return (
    <div className="bg-canvas-sunken">
      <div className="container-page py-12 sm:py-16 lg:py-20">
        {/* On mobile the form comes first: a visitor who tapped "See Current
            Opportunities" should land on step 1, not on a screen of preamble.
            The supporting copy follows below. On large screens the intro sits
            alongside as a sticky column. */}
        <div className="mb-8 lg:hidden">
          <p className="eyebrow">{SEGMENT_COPY.registerEyebrow}</p>
          <h1 className="mt-3 font-display text-display-md text-ink-900">
            {SEGMENT_COPY.registerTitle}
          </h1>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-600">
            {HL
              ? "A few short questions, about two minutes. No obligation to buy."
              : "Seven short questions, about two minutes. No obligation to purchase."}
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="order-2 lg:order-1 lg:sticky lg:top-28 lg:self-start">
            <div className="hidden lg:block">
              <p className="eyebrow">{SEGMENT_COPY.registerEyebrow}</p>
              <h1 className="mt-4 font-display text-display-lg text-ink-900">
                {SEGMENT_COPY.registerTitle}
              </h1>
              <p className="mt-5 text-[1.0625rem] leading-[1.7] text-ink-600">
                {SEGMENT_COPY.registerLead}
              </p>
            </div>

            <div className="lg:mt-8">
              <p className="eyebrow">Why Register?</p>
              <div className="mt-4">
                <CheckList items={[...SEGMENT_COPY.registerBullets]} />
              </div>
            </div>

            <Disclaimer className="mt-8" />
          </div>

          <div className="order-1 lg:order-2">
            <InvestorForm source="register_page" segment={SEGMENT} />
          </div>
        </div>
      </div>
    </div>
  );
}
