import Link from "next/link";
import { CtaBand, Disclaimer, Section, SectionHeading } from "@/components/ui";
import InlineForm from "@/components/InlineForm";
import { BlueprintPattern } from "@/components/Imagery";
import { LANDING_PAGES } from "@/lib/content/landing-pages";
import { SEGMENT_COPY } from "@/lib/site";

/**
 * The house and land homepage.
 *
 * Rendered at `/` when NEXT_PUBLIC_SITE_SEGMENT=house_land, and always
 * available at `/house-and-land`. Like every public page it reads nothing from
 * the database: it markets the kinds of home a buyer might be shown, never an
 * individual package, builder, estate or address.
 */

const STEPS = [
  {
    title: "Tell us what you're looking for",
    body: "Who you're buying for, your budget, the area and your timing. About two minutes.",
  },
  {
    title: "We compare it with what's available",
    body: "We check your answers against the house and land options currently available through our network.",
  },
  {
    title: "We contact you if something may suit",
    body: "If an option appears to fit, we'll talk it through with you. If not, we'll keep your details and get in touch when something comes up.",
  },
];

const AUDIENCES = [
  {
    title: "First home buyers",
    body: "Understand the process, the costs and the support that may be available before you commit.",
    href: "/first-home-buyer-house-and-land",
  },
  {
    title: "Moving or upgrading",
    body: "Compare building new with buying an established home, and what each involves.",
    href: "/house-and-land-vs-established-home",
  },
  {
    title: "Investors",
    body: "See how house and land purchases work, and what to understand about the risks.",
    href: "/house-and-land-packages-melbourne",
  },
];

const FAQS = [
  {
    q: "Do you publish a list of available house and land packages?",
    a: "No. We don't publish listings. Register your budget, area and timing and we'll contact you if something currently available appears relevant.",
  },
  {
    q: "Does it cost anything to register?",
    a: "No. Our service is free for buyers, and there's no obligation to buy. We're paid a commission by the developer or builder when you buy a package through us, and we'll always tell you that before you decide.",
  },
  {
    q: "Do you give financial advice?",
    a: "No. Information on this site is general in nature. A licensed broker or financial adviser can look at your situation, and a solicitor or conveyancer can review any contract.",
  },
];

export default function HouseLandHome() {
  const guides = LANDING_PAGES.filter((p) => p.segment === "house_land");

  return (
    <>
      <section className="relative overflow-hidden border-b border-ink-100 bg-canvas">
        <BlueprintPattern className="pointer-events-none absolute inset-0 h-full w-full text-ink-100/30 sm:text-ink-100/70" />
        <div className="container-page relative py-16 sm:py-24 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-16">
            <div className="animate-fade-up">
              <p className="eyebrow">
                House &amp; Land
                <span className="hidden sm:inline"> · Melbourne &amp; Victoria</span>
              </p>
              <h1 className="mt-4 font-display text-display-xl text-ink-900">
                New house and land options, matched to your budget
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-[1.65] text-ink-600">
                Tell us your budget, the area you&rsquo;re considering and your timing. We&rsquo;ll let
                you know when an option comes up that appears to suit.
              </p>
              <ul className="mt-8 space-y-2 text-[0.9375rem] text-ink-700">
                <li>Two-minute registration</li>
                <li>Melbourne and regional Victoria</li>
                <li>Free for buyers. No obligation to buy</li>
              </ul>
            </div>

            <div className="animate-fade-up">
              <InlineForm
                source="home_house_land"
                segment="house_land"
                heading="See what may suit you"
                subheading="A few quick taps, then your details. About two minutes."
              />
            </div>
          </div>
        </div>
      </section>

      <Section tone="canvas" id="how-it-works">
        <div className="container-page">
          <SectionHeading eyebrow="How It Works" title="Three steps, no obligation" />
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="card">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-sm font-semibold text-canvas">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink-900">{step.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-600">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section tone="sunken">
        <div className="container-page">
          <SectionHeading eyebrow="Who It's For" title="Where are you starting from?" />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {AUDIENCES.map((a) => (
              <Link key={a.title} href={a.href} className="card transition hover:shadow-lift">
                <h3 className="text-lg font-semibold text-ink-900">{a.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-600">{a.body}</p>
                <span className="mt-5 inline-block text-sm font-semibold text-ink-900 underline underline-offset-4">
                  Read more
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="canvas">
        <div className="container-page">
          <SectionHeading eyebrow="Guides and tools" title="Understand the process first" />
          <ul className="mt-10 grid max-w-3xl gap-3">
            <li>
              <Link
                href="/house-and-land-cost-calculator"
                className="block rounded-xl border border-brass-200 bg-canvas-sunken px-5 py-4 text-[0.9375rem] font-semibold text-ink-900 transition hover:border-ink-300"
              >
                House and land cost calculator
                <span className="mt-0.5 block text-sm font-normal text-ink-500">
                  Estimate your total cost, loan and the interest while it&rsquo;s built.
                </span>
              </Link>
            </li>
            {guides.map((g) => (
              <li key={g.slug}>
                <Link
                  href={`/${g.slug}`}
                  className="block rounded-xl border border-ink-100 px-5 py-4 text-[0.9375rem] font-medium text-ink-800 transition hover:border-ink-300"
                >
                  {g.h1}
                </Link>
              </li>
            ))}
          </ul>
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
        title={SEGMENT_COPY.ctaBandTitle}
        body={SEGMENT_COPY.ctaBandBody}
        primaryLabel="Register your interest"
        primaryHref="/register"
      />
    </>
  );
}
