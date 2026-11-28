import type { LandingPage } from "./landing-pages";

/**
 * House and land SEO pages.
 *
 * Same rules as every other page in lib/content: each page targets a search
 * intent, never an individual property. No builder, developer, estate or
 * address appears here, and any figure is explicitly illustrative. Grants and
 * concessions are described in general terms only — the numbers and the
 * eligibility rules change, and a stale figure on a page is worse than none.
 *
 * Wording: "may", "can", "depending on". No claim that one way of buying
 * beats another, and no promise about price, rent, growth or timing.
 */

export const HOUSE_LAND_PAGES: LandingPage[] = [
  {
    slug: "house-and-land-packages-melbourne",
    segment: "house_land",
    prefill: { propertyType: "house_land", locationScope: "melbourne" },
    art: "streetscape",
    eyebrow: "House & Land",
    h1: "House and Land Packages in Melbourne",
    intro:
      "A house and land package pairs a block of land with a new home built on it. Packages are mostly found in Melbourne's growth areas, and what is available depends on your budget, the area and the timing.",
    metaTitle: "House and Land Packages Melbourne | What to Know Before You Buy",
    metaDescription:
      "How house and land packages work in Melbourne, what is and isn't included, and what to check before you commit. Register your budget and area to see what may suit.",
    sections: [
      {
        heading: "How a house and land package works",
        paragraphs: [
          "Most packages involve two agreements rather than one. You buy the land under a contract of sale, and you sign a separate contract with a builder to construct the home. The two can settle and be paid at different points, and how they are structured can change what you pay in duty and how your loan is drawn.",
          "Land in new estates is often sold before the individual titles are issued. That means there can be a wait between signing and settling on the land, and the build usually starts after settlement.",
        ],
      },
      {
        heading: "What to ask about before you compare packages",
        bullets: [
          "What the advertised price includes, in writing, and what is left out",
          "Site costs such as soil conditions, cut and fill, and retaining walls",
          "Whether driveways, fencing, landscaping, window coverings and floor coverings are included",
          "The estimated timing for the land title and for the build",
          "Any estate design guidelines that restrict what can be built on the lot",
          "What happens to the price if the start date moves",
        ],
      },
      {
        heading: "Where packages tend to be found",
        paragraphs: [
          "New estates are generally in Melbourne's outer north, west and south-east, and around Geelong and other regional centres. Land size, distance to the city and the stage of the surrounding infrastructure vary widely between estates, and each affects price.",
          "Rather than guessing which area suits you, it is usually more productive to share your budget and preferred area and let someone who works in this market tell you what is realistic.",
        ],
      },
      {
        heading: "Risks to understand",
        paragraphs: [
          "Building a home carries risks that buying an established home does not: construction delays, cost changes, and the value of the finished home being different to what you expected when you signed. Interest rates can also change during the build.",
          "Consider how long you could comfortably cover your current housing costs and your loan repayments together if the build runs late, and get independent legal and financial advice before you sign.",
        ],
      },
    ],
    faqs: [
      {
        q: "Are the prices I see online the full cost?",
        a: "Not always. A base price may exclude site costs, landscaping, fencing and other items. Ask for a written list of what is included and a total estimate of everything you would need to pay to move in.",
      },
      {
        q: "Do you publish a list of available packages?",
        a: "No. We don't publish listings. Register your budget, area and timing and we'll contact you if something currently available appears relevant.",
      },
      {
        q: "Does it cost me anything to register?",
        a: "No. Our service is free for buyers, and there's no obligation to buy. We're paid a commission by the developer or builder when you buy a package through us, and we'll always tell you that before you decide.",
      },
    ],
    related: [
      "/first-home-buyer-house-and-land",
      "/house-and-land-packages-500k-to-750k",
      "/construction-loan-stages-explained",
    ],
  },
  {
    slug: "first-home-buyer-house-and-land",
    segment: "house_land",
    prefill: { propertyType: "house_land", buyerType: "first_home_buyer" },
    art: "streetscape",
    eyebrow: "First Home Buyers",
    h1: "House and Land for First Home Buyers",
    intro:
      "Building a first home can be a different experience to buying an established one. Understanding the process, the costs and the support that may be available can help you decide whether it suits you.",
    metaTitle: "First Home Buyer House and Land | Costs, Grants and Process",
    metaDescription:
      "What first home buyers should understand about house and land: how the process works, what schemes may be available, and what to check. Register to see options that may suit.",
    sections: [
      {
        heading: "Support that may be available",
        paragraphs: [
          "State and federal governments have, at various times, offered grants, duty concessions or deposit schemes to first home buyers. Some apply only to new homes or to homes below a price cap, and some apply differently to land and to a completed home.",
          "The rules, caps and eligibility change, so any figure you read online may be out of date. Check the current rules with your state revenue office and ask your lender or broker which schemes apply to your situation.",
        ],
      },
      {
        heading: "Costs beyond the price of the package",
        bullets: [
          "Stamp duty, which may be charged on the land rather than the finished home, depending on how the purchase is structured and any concessions you qualify for",
          "Legal and conveyancing fees",
          "Loan costs and lender's mortgage insurance, depending on your deposit",
          "Building and landlord insurance requirements during construction",
          "Costs outside the base price, such as landscaping, fencing and window coverings",
          "Rent or other housing costs you keep paying while the home is being built",
        ],
      },
      {
        heading: "How the loan usually works",
        paragraphs: [
          "Construction loans are generally paid out in stages as each part of the build is completed, and interest is usually charged on the amount drawn so far. Your repayments can therefore rise gradually during the build. Lenders vary in how they structure this, so it is worth speaking to a broker early.",
        ],
      },
      {
        heading: "Things first home buyers commonly consider",
        bullets: [
          "How much deposit they have, and where the rest of the costs will come from",
          "Whether a smaller lot or a townhouse would reduce the entry price",
          "How far they are willing to travel for work",
          "How long they could cover rent plus repayments if the build runs late",
        ],
      },
    ],
    faqs: [
      {
        q: "Am I eligible for a first home buyer grant?",
        a: "It depends on your circumstances, the price of what you are buying and the rules in force at the time. We can't assess eligibility. Check with your state revenue office and your lender or broker.",
      },
      {
        q: "How much deposit do I need?",
        a: "It varies by lender and by scheme. A smaller deposit may mean paying lender's mortgage insurance. Speak to a broker about what is realistic for you.",
      },
      {
        q: "Is building cheaper than buying an established home?",
        a: "It can be in some areas and not in others, depending on the land, the design and the extras you choose. We can't say which will be cheaper for you without knowing your situation.",
      },
    ],
    related: [
      "/house-and-land-packages-melbourne",
      "/construction-loan-stages-explained",
      "/house-and-land-vs-established-home",
    ],
  },
  {
    slug: "house-and-land-packages-500k-to-750k",
    segment: "house_land",
    prefill: { propertyType: "house_land", budget: "500k_750k" },
    art: "streetscape",
    eyebrow: "$500,000 – $750,000",
    h1: "House and Land Packages Between $500,000 and $750,000",
    intro:
      "A budget in this range can reach different things in different parts of Melbourne. What is available depends on the area, the lot size and the home you are looking for.",
    metaTitle: "House and Land Packages $500,000 to $750,000 | Melbourne",
    metaDescription:
      "What a $500,000 to $750,000 budget may reach in house and land, and what affects the price. Register your budget and area to see what may suit.",
    sections: [
      {
        heading: "What shapes the price",
        bullets: [
          "Distance from the city and the stage of surrounding roads, schools and transport",
          "Lot size and shape, and whether the lot is corner, sloping or backing onto something",
          "Home size, number of bedrooms and level of fittings",
          "Site costs, which depend on the lot itself",
          "Whether the package includes landscaping, fencing and floor coverings",
        ],
      },
      {
        heading: "Illustrative example",
        paragraphs: [
          "For illustration only, and not tied to any real property: a buyer with a budget of $650,000 in total may split it roughly as land plus build plus extras. Changing the land size, the home design or the inclusions can move that split, and the total, by tens of thousands of dollars.",
          "Because the mix varies so much, it is more useful to describe your budget and your must-haves than to compare headline prices.",
        ],
      },
      {
        heading: "Things to keep in mind at this budget",
        bullets: [
          "A smaller lot or a townhouse may allow a more central area",
          "A larger lot may mean a more distant area",
          "Add the costs beyond the package price before deciding what you can afford",
          "Ask what could change the price between signing and handover",
        ],
      },
    ],
    faqs: [
      {
        q: "Will this budget buy a house and land package?",
        a: "It depends on the area and the home. In some parts of Melbourne this range may reach a house and land package, and in others it may be more limited. Tell us your area and we can say what appears realistic.",
      },
      {
        q: "Does the price include everything?",
        a: "Not always. Ask for a written list of inclusions and a total estimate before comparing packages.",
      },
    ],
    related: [
      "/house-and-land-packages-melbourne",
      "/first-home-buyer-house-and-land",
      "/house-and-land-vs-established-home",
    ],
  },
  {
    slug: "house-and-land-vs-established-home",
    segment: "house_land",
    prefill: { propertyType: "open_residential" },
    art: "streetscape",
    eyebrow: "Comparing Options",
    h1: "House and Land vs Buying an Established Home",
    intro:
      "Neither is better for everyone. They differ in cost structure, timing, risk and what you get at the end, and the right choice depends on your circumstances.",
    metaTitle: "House and Land vs Established Home | Key Differences",
    metaDescription:
      "How building a new home on land compares with buying an established one: timing, costs, risks and trade-offs. Register to see options that may suit you.",
    sections: [
      {
        heading: "Where they differ",
        bullets: [
          "Timing: an established home can usually be occupied sooner, while building takes time after settlement",
          "Costs: new builds can have different stamp duty treatment and may qualify for different schemes, depending on your circumstances",
          "Choice: building lets you choose a design, while an established home lets you see exactly what you are buying",
          "Location: new estates are often further out, while established homes are available across more areas",
          "Maintenance: a new home may need less maintenance in its early years",
          "Risk: construction delays and cost changes apply to building but not to buying a finished home",
        ],
      },
      {
        heading: "Questions worth asking yourself",
        bullets: [
          "How long could I comfortably wait before moving in?",
          "How much do I value choosing the design?",
          "Which areas do I realistically need, for work, family and schools?",
          "How comfortable am I with a staged loan and a construction timeline?",
        ],
      },
      {
        heading: "Get independent advice",
        paragraphs: [
          "A solicitor or conveyancer can explain the contracts, and a broker or financial adviser can model the costs for your situation. We can show you house and land options that may suit, but we don't tell you which approach is right for you.",
        ],
      },
    ],
    faqs: [
      {
        q: "Which one is the better investment?",
        a: "We can't say one is better. Outcomes depend on the property, the area, the timing and your circumstances, and past results don't predict future ones. Obtain independent advice.",
      },
      {
        q: "Can I buy house and land to rent out?",
        a: "Many investors do. Rent, vacancy and growth depend on the area and the property and can't be promised. Consider independent tax and financial advice before deciding.",
      },
    ],
    related: [
      "/house-and-land-packages-melbourne",
      "/first-home-buyer-house-and-land",
      "/construction-loan-stages-explained",
    ],
  },
  {
    slug: "construction-loan-stages-explained",
    segment: "house_land",
    prefill: { propertyType: "house_land" },
    art: "streetscape",
    eyebrow: "Finance",
    h1: "Construction Loan Stages Explained",
    intro:
      "A construction loan is usually paid out in stages as your home is built, rather than all at once. Knowing how the stages work can make the repayments and the timeline easier to plan for.",
    metaTitle: "Construction Loan Stages Explained | House and Land",
    metaDescription:
      "How construction loans are usually drawn down in stages during a build, and what that means for repayments. General information only.",
    sections: [
      {
        heading: "The usual stages",
        paragraphs: [
          "Lenders commonly pay the builder in progress payments tied to the completion of each stage of the build. The names and the number of stages vary by builder and lender, but they often follow this pattern:",
        ],
        bullets: [
          "Deposit, paid when the building contract is signed",
          "Base, once the slab or footings are complete",
          "Frame, once the frame is up",
          "Lock-up, once the roof, walls, windows and doors are in",
          "Fixing, once internal fittings are installed",
          "Completion, at handover",
        ],
      },
      {
        heading: "What it means for repayments",
        paragraphs: [
          "Interest is generally charged only on the amount drawn so far, so repayments tend to rise as more stages are paid. The amounts depend on your loan, your lender's terms and the interest rate at the time, and rates can change during the build.",
          "Land is usually paid for first, so repayments on the land loan may begin before the build does. Ask your lender or broker how the land and construction loans would work together.",
        ],
      },
      {
        heading: "Questions to ask a lender or broker",
        bullets: [
          "How are the stages and amounts set?",
          "What happens if the build runs longer than planned?",
          "When do repayments start, and how do they change?",
          "What is the process for each progress payment?",
        ],
      },
    ],
    faqs: [
      {
        q: "Do I pay the full loan amount from day one?",
        a: "Usually not. Interest is generally charged on the amount drawn so far, but the details depend on your lender.",
      },
      {
        q: "Can you arrange a construction loan for me?",
        a: "We don't provide finance or credit advice. A licensed broker or lender can explain your options.",
      },
    ],
    related: [
      "/first-home-buyer-house-and-land",
      "/house-and-land-packages-melbourne",
      "/house-and-land-vs-established-home",
    ],
  },
];
