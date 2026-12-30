import { Suspense } from "react";
import { StudioWorkspace } from "@/components/StudioWorkspace";

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 text-center font-mono text-xs uppercase tracking-[0.2em] text-[#a89f91]">
          Loading Atelier Studio...
        </div>
      }
    >
      <StudioWorkspace />
    </Suspense>
  );
}
