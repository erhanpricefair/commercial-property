import type { Metadata } from "next";
import Link from "next/link";
import HouseLandCalculator from "@/components/HouseLandCalculator";
import { Breadcrumbs, CtaBand, Disclaimer, Section, SectionHeading } from "@/components/ui";

const TITLE = "House and Land Cost Calculator | Estimate Your Total Cost";
const DESCRIPTION =
  "Estimate the total cost of building a home on land: stamp duty, loan size, interest during the build and the cash you may need. Free, and nothing you enter is saved.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/house-and-land-cost-calculator" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/house-and-land-cost-calculator" },
};

const FAQS = [
  {
    q: "Is anything I type saved?",
    a: "No. The calculator runs in your browser and the figures you enter are not sent anywhere. If you choose to register, only your budget range goes with your details.",
  },
  {
    q: "Why is stamp duty on the land only?",
    a: "When land and the build are bought under separate contracts, duty is generally charged on the land rather than the finished home. How your purchase is structured can change this, so confirm it with your conveyancer.",
  },
  {
    q: "Does this include first home buyer and home buyer duty savings?",
    a: "Yes, for Victorian duty. Choose whether you're investing, buying your home, or buying your first home, and the estimate uses the State Revenue Office's rates for that option. Whether you qualify depends on conditions such as moving in on time and, for first home buyers, never having owned and lived in a home before, so confirm with the State Revenue Office or your conveyancer. Grants such as the First Home Owner Grant are not included.",
  },
  {
    q: "How accurate is the interest figure?",
    a: "It's an estimate. It assumes your land loan runs for the whole build and each construction payment is drawn in turn, at the rate you enter. Lenders and builders structure stages differently, and rates can change during a build.",
  },
];

export default function CalculatorPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <div className="border-b border-ink-100 bg-canvas">
        <div className="container-page py-12 sm:py-16">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Cost calculator" }]} />
          <p className="eyebrow">Free tool</p>
          <h1 className="mt-4 max-w-3xl font-display text-display-xl text-ink-900">
            House and Land Cost Calculator
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-[1.65] text-ink-600">
            See what building on a block may cost in total: the deposit, stamp duty, the loan, the
            interest while the home is built and the rent you may still be paying. Change any figure
            and the estimate updates.
          </p>
        </div>
      </div>

      <Section tone="sunken">
        <div className="container-page">
          <HouseLandCalculator />
        </div>
      </Section>

      <Section tone="canvas">
        <div className="container-page">
          <SectionHeading
            eyebrow="Reading your estimate"
            title="What the numbers include, and what they don't"
          />
          <div className="prose-editorial mt-8 max-w-3xl">
            <p>
              The estimate adds the land, the build and any extras, then stamp duty and other costs.
              It treats the loan as covering the land and the build contract only, with duty, extras
              and fees paid from your own cash, which is how lenders commonly work.
            </p>
            <p>
              Stamp duty uses the Victorian State Revenue Office&rsquo;s rates for the option you
              choose, on the land only. It leaves out grants, mortgage insurance, rate changes,
              ongoing costs such as council rates and insurance, and anything that varies by
              lender. If your loan
              is more than 80% of the land and build price, the calculator says so, because
              mortgage insurance may then apply.
            </p>
            <p>
              Want the process explained first? Read{" "}
              <Link href="/construction-loan-stages-explained" className="underline underline-offset-4">
                how construction loan stages work
              </Link>{" "}
              or{" "}
              <Link href="/first-home-buyer-house-and-land" className="underline underline-offset-4">
                house and land for first home buyers
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>

      <Section tone="sunken">
        <div className="container-page">
          <SectionHeading eyebrow="Common Questions" title="Frequently asked" />
          <div className="mt-10 max-w-3xl space-y-8">
            {FAQS.map((faq) => (
              <div key={faq.q} className="border-b border-ink-100 pb-8 last:border-0 last:pb-0">
                <h3 className="text-base font-semibold text-ink-900">{faq.q}</h3>
                <p className="mt-3 text-[0.9375rem] leading-[1.7] text-ink-600">{faq.a}</p>
              </div>
            ))}
          </div>
          <Disclaimer className="mt-10" />
        </div>
      </Section>

      <CtaBand
        title="Tell us what you're looking for"
        body="Share your budget, area and timing and we'll identify house and land options that may suit you."
        primaryLabel="Register your interest"
        secondaryLabel="All house and land guides"
        secondaryHref="/house-and-land"
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
