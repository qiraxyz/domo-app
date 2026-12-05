import type { Metadata } from "next";

import { HomeView } from "@/components/HomeView";

export const metadata: Metadata = {
  title: "DomoApp — Dominant Mount Value List",
  description:
    "DomoApp shows dominant values, medians, and price ranges for Fisch mounts, extracted from 305,064 Discord messages classified by an SVM Linear model.",
};

export default function Home() {
  return <HomeView />;
}
