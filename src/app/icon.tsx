import { ImageResponse } from "next/og";
import { BRAND_COLOURS, CommercialMarkPaths, HouseLandMarkPaths } from "@/components/BrandMark";
import { SEGMENT } from "@/lib/site";

/**
 * Favicon for whichever business this deployment is. A metadata file, not a
 * layout: it wraps nothing, so it can't reintroduce the shared-shell leak the
 * route groups exist to prevent.
 */
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  const hl = SEGMENT === "house_land";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#14161A",
          borderRadius: 14,
        }}
      >
        <svg width={hl ? 48 : 40} height={hl ? 48 : 40} viewBox="0 0 24 24" fill="none">
          {hl ? (
            <HouseLandMarkPaths {...BRAND_COLOURS.onDark} />
          ) : (
            <CommercialMarkPaths ink="#FBFAF8" accent="#9C7A46" />
          )}
        </svg>
      </div>
    ),
    size,
  );
}
