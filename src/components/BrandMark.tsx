import { SEGMENT } from "@/lib/site";

/**
 * The logo mark for each business, drawn on a 24×24 grid.
 *
 * Abstract by rule (see CLAUDE.md): a generic house outline, never a picture
 * of a real building. EstateMatch Vic is a house sitting on a land line that
 * runs straight out into an arrow — from the right block to your new home.
 *
 * Paths only, no CSS, so the same marks work in the header, in `next/og`
 * images (which support a subset of SVG) and in the favicon.
 */

type Colours = { ink: string; accent: string };

export const BRAND_COLOURS = {
  onDark: { ink: "#FBFAF8", accent: "#C3A26A" },
  onLight: { ink: "#14161A", accent: "#9C7A46" },
} as const;

export function HouseLandMarkPaths({ ink, accent }: Colours) {
  return (
    <>
      <path d="M4.6 11.4 12 5l7.4 6.4" stroke={ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.6 9.8v8.4M17.4 9.8v4.6" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M3 18.2h16.6" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17.6 15.9l2.5 2.3-2.5 2.3" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

export function CommercialMarkPaths({ ink, accent }: Colours) {
  return (
    <>
      <path d="M3 21V9l7-4.5V21" stroke={ink} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M10 21V11l7 4v6" stroke={accent} strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M2 21h20" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />
    </>
  );
}

/** The current deployment's mark as an inline SVG. */
export default function BrandMark({
  size = 18,
  colours,
}: {
  size?: number;
  colours?: Colours;
}) {
  // The commercial mark keeps its original brass so that site doesn't change.
  colours ??= SEGMENT === "house_land" ? BRAND_COLOURS.onDark : { ink: "#FBFAF8", accent: "#9C7A46" };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {SEGMENT === "house_land" ? <HouseLandMarkPaths {...colours} /> : <CommercialMarkPaths {...colours} />}
    </svg>
  );
}
