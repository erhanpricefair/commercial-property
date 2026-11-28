import type { Metadata } from "next";
import HouseLandHome from "@/components/HouseLandHome";

export const metadata: Metadata = {
  title: "House and Land Packages Melbourne | New Home Options",
  description:
    "Looking at new house and land in Melbourne? Tell us your budget, location and timing and we'll identify options that may suit. No obligation.",
  alternates: { canonical: "/house-and-land" },
};

export default function HouseAndLandPage() {
  return <HouseLandHome />;
}
