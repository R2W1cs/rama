import { Suspense } from "react";
import { Experience } from "@/components/Experience";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="dusk-sky min-h-dvh" aria-hidden />
      }
    >
      <Experience />
    </Suspense>
  );
}
