/**
 * Site-wide configuration. Everything visitor-facing is deliberately generic:
 * no developer, project, or property identity appears anywhere in this file,
 * and nothing here is derived from the private opportunity database.
 */

/**
 * Which business this deployment is. The same codebase serves both: set
 * NEXT_PUBLIC_SITE_SEGMENT=house_land on the house and land deployment (for
 * example a subdomain) and leave it unset for the commercial site. Everything
 * public — navigation, homepage, sitemap, titles — follows from this one value.
 */
export const SEGMENT: "commercial" | "house_land" =
  process.env.NEXT_PUBLIC_SITE_SEGMENT === "house_land" ? "house_land" : "commercial";

const HL = SEGMENT === "house_land";

export const SITE = {
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? (HL ? "House and Land Direct" : "Commercial Investor Access"),
  shortName: process.env.NEXT_PUBLIC_SITE_SHORT_NAME ?? (HL ? "H&L Direct" : "Investor Access"),
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com.au").replace(/\/$/, ""),
  tagline: HL
    ? "Find new house and land options that may suit your budget."
    : "Access selected commercial property investment opportunities.",
  description: HL
    ? "Tell us your budget, location and timing and we'll identify new house and land options that may suit you."
    : "Register your investment criteria and we'll identify commercial property opportunities that may suit your budget, strategy and objectives.",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "invest@example.com.au",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
  region: "Melbourne, Victoria",
  legalName:
    process.env.NEXT_PUBLIC_LEGAL_NAME ?? (HL ? "House and Land Direct" : "Commercial Investor Access"),
  abn: process.env.NEXT_PUBLIC_ABN ?? "",
} as const;

/** Page metadata and a few labels that differ by segment. */
export const SEGMENT_COPY = HL
  ? {
      defaultTitle: "House and Land Packages Melbourne | New Home Options",
      metaDescription:
        "Looking at new house and land in Melbourne? Tell us your budget, location and timing and we'll identify options that may suit. No obligation.",
      keywords: [
        "house and land packages Melbourne",
        "first home buyer house and land",
        "new home builds Melbourne",
        "construction loan",
        "house and land Victoria",
      ],
      serviceType: "House and land buyer matching service",
      primaryCta: "See What May Suit",
      registerEyebrow: "House & Land",
      registerTitle: "Tell us what you\u2019re looking for",
      registerLead:
        "A few short questions, about two minutes. We\u2019ll compare your answers with the house and land options available through our network and get in touch if something appears to suit.",
      registerBullets: [
        "Be matched to options available through our network",
        "Match options to your budget, area and timing",
        "Skip hundreds of listings that don\u2019t fit",
        "Talk to a person who works in house and land every day",
        "No obligation to buy",
      ],
      ctaBandTitle: "Tell us what you\u2019re looking for",
      ctaBandBody:
        "Share your budget, area and timing and we\u2019ll identify house and land options that may suit you.",
    }
  : {
      defaultTitle: "Commercial Property Investment Opportunities Melbourne | Investor Access",
      metaDescription:
        "Explore selected commercial property investment opportunities across Melbourne. Register your criteria and receive opportunities that may suit your budget and investment strategy.",
      keywords: [
        "commercial property investment",
        "commercial property Melbourne",
        "warehouse investment",
        "industrial property investment",
        "storage investment",
        "small commercial property",
        "income producing property",
      ],
      serviceType: "Commercial property investor matching service",
      primaryCta: "See Current Opportunities",
      registerEyebrow: "Investor Access",
      registerTitle: "Tell us what you\u2019re looking for",
      registerLead:
        "Seven short questions. We\u2019ll compare your criteria against the opportunities currently available through our network and get in touch if something appears relevant.",
      registerBullets: [
        "Access selected opportunities",
        "Match opportunities to your criteria",
        "Avoid searching through hundreds of irrelevant listings",
        "Receive relevant information directly",
        "No obligation to purchase",
      ],
      ctaBandTitle: "Tell us what you\u2019re looking for",
      ctaBandBody:
        "Register your investment criteria and we\u2019ll identify commercial property opportunities that may suit your budget, strategy and objectives.",
    };

export const DISCLAIMER_SHORT =
  "Information provided is general in nature and does not constitute financial, legal or investment advice.";

export const DISCLAIMER_FULL = HL
  ? "Information provided on this website is general in nature and does not constitute financial, legal or investment advice. It does not take into account your objectives, financial situation or needs. Buying a home involves risks, including changes in market conditions, changes in value, construction delays and changes in interest rates. Grants, concessions and costs depend on your circumstances and change over time. Check current rules with the relevant authority, and obtain independent professional advice before making a decision. No representation is made that any particular outcome, rental income or capital growth will be achieved."
  : "Information provided on this website is general in nature and does not constitute financial, legal or investment advice. It does not take into account your objectives, financial situation or needs. Commercial property involves risks, including vacancy, tenant default, changes in market conditions and changes in value. Investors should conduct their own due diligence and obtain independent professional advice before making an investment decision. No representation is made that any particular outcome, rental income, yield or capital growth will be achieved.";

/** Canonical primary and secondary calls to action, used site-wide. */
export const CTA = {
  primary: { label: "See Current Opportunities", href: "/register" },
  secondary: { label: "How It Works", href: "/how-it-works" },
  register: { label: "Register for Investor Access", href: "/register" },
  guide: { label: "Get the Investor Starter Guide", href: "/guide" },
} as const;
