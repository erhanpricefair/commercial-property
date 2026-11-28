import { ImageResponse } from "next/og";
import { OgCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/OgImage";
import { CAMPAIGNS, getCampaign } from "@/lib/content/campaigns";
import { SEGMENT } from "@/lib/site";

export const runtime = "nodejs";
export const alt =
  SEGMENT === "house_land" ? "House and land options" : "Commercial property investment opportunities";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  // Only this deployment's campaigns, matching the page route.
  return CAMPAIGNS.filter((c) => (c.segment ?? "commercial") === SEGMENT).map((campaign) => ({
    slug: campaign.slug,
  }));
}

/**
 * Each campaign gets its own link preview, so a shared or re-posted ad link
 * carries that campaign's message rather than a generic one.
 */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const campaign = getCampaign(slug);
  const hl = campaign?.segment === "house_land";

  return new ImageResponse(
    <OgCard
      eyebrow={campaign?.eyebrow ?? (hl ? "House & Land" : "Investor Access")}
      title={
        campaign?.h1 ??
        (hl
          ? "House and land options, matched to your budget"
          : "Commercial property opportunities, matched to your criteria")
      }
      note={hl ? "Register your interest · No obligation to buy" : "Register your criteria · No obligation to purchase"}
    />,
    size,
  );
}
