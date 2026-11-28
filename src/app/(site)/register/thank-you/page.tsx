import Link from "next/link";
import type { Metadata } from "next";
import { CheckList } from "@/components/ui";
import { SEGMENT, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Registration Received",
  description: `Thanks for registering with ${SITE.name}. We've received your details.`,
  // A conversion confirmation page has no search value and shouldn't collect
  // organic traffic that skips the form.
  robots: { index: false, follow: true },
};

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ segment?: string }>;
}) {
  // The house and land form can sit on a commercial deployment (and the other
  // way round), so the form says which it was rather than the page guessing.
  const { segment } = await searchParams;
  const hl = SEGMENT === "house_land" || segment === "house_land";

  return (
    <div className="bg-canvas-sunken">
      <div className="container-narrow py-16 sm:py-24">
        <div className="card text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ink-900" aria-hidden="true">
            <svg className="h-6 w-6 text-brass-400" viewBox="0 0 24 24" fill="none">
              <path d="M4 12.5l5 5L20 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>

          <h1 className="mt-6 font-display text-display-md text-ink-900">
            {hl ? "Thanks — your details have been received" : "Thanks — your criteria have been received"}
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[1.0625rem] leading-[1.7] text-ink-600">
            We&rsquo;ve sent a confirmation to your email. Here&rsquo;s what happens next.
          </p>

          <ol className="mx-auto mt-9 max-w-md space-y-5 text-left">
            {[
              {
                t: "We review what's available",
                d: hl
                  ? "Your answers are compared against the house and land options currently available through our network."
                  : "Your criteria are compared against the opportunities currently available through our network.",
              },
              {
                t: "We get in touch if something fits",
                d: hl
                  ? "You'll hear from us using the contact method you selected. If nothing suitable is available right now, we'll keep your details on file."
                  : "You'll hear from us using the contact method you selected. If nothing suitable is available right now, we'll keep your criteria on file.",
              },
              {
                t: "You decide",
                d: hl
                  ? "You review the information and decide whether you want to take it further. There's no obligation to buy at any stage."
                  : "You review the information and decide whether you want to take it further. There's no obligation at any stage.",
              },
            ].map((item, i) => (
              <li key={item.t} className="flex gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-canvas-sunken text-sm font-semibold text-ink-800">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-ink-900">{item.t}</p>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-600">{item.d}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-10 rounded-xl border border-ink-100 bg-canvas-sunken p-6 text-left">
            <p className="eyebrow">While you wait</p>
            <div className="mt-4">
              <CheckList
                items={
                  hl
                    ? [
                        <>
                          Read about{" "}
                          <Link href="/first-home-buyer-house-and-land" className="font-semibold text-ink-900 underline underline-offset-4">
                            house and land for first home buyers
                          </Link>
                        </>,
                        <>
                          See how{" "}
                          <Link href="/construction-loan-stages-explained" className="font-semibold text-ink-900 underline underline-offset-4">
                            construction loan stages work
                          </Link>
                        </>,
                        <>
                          Understand{" "}
                          <Link href="/house-and-land-packages-melbourne" className="font-semibold text-ink-900 underline underline-offset-4">
                            what a house and land package includes
                          </Link>
                        </>,
                      ]
                    : [

                  <>
                    Read the{" "}
                    <Link href="/guide" className="font-semibold text-ink-900 underline underline-offset-4">
                      Commercial Property Investor Starter Guide
                    </Link>
                  </>,
                  <>
                    Browse our{" "}
                    <Link href="/resources" className="font-semibold text-ink-900 underline underline-offset-4">
                      investor resources
                    </Link>
                  </>,
                  <>
                    Understand{" "}
                    <Link href="/how-it-works" className="font-semibold text-ink-900 underline underline-offset-4">
                      how the process works
                    </Link>
                  </>,
                    ]
                }
              />
            </div>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-ink-400">
            {hl
              ? "Information provided is general in nature and does not constitute financial, legal or investment advice. Grants, concessions and costs depend on your circumstances and change over time, so check current rules and obtain independent professional advice before making a decision."
              : "Information provided is general in nature and does not constitute financial, legal or investment advice. Commercial property involves risks and investors should conduct their own due diligence and obtain independent professional advice before making an investment decision."}
          </p>
        </div>
      </div>
    </div>
  );
}
