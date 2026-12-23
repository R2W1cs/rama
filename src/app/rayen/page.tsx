import type { Metadata } from "next";
import { Suspense } from "react";
import { RayenGate } from "@/components/RayenGate";

export const metadata: Metadata = {
  title: "كلمات راما — ريان",
  robots: { index: false, follow: false },
};

export default function RayenPage() {
  return (
    <Suspense fallback={<div className="dusk-sky min-h-dvh" aria-hidden />}>
      <RayenGate />
    </Suspense>
  );
}
