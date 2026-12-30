"use client";

import { AasOpticalViewport } from "@/components/AasOpticalViewport";

export type LatticeMode = "hardened" | "legacy";

/**
 * 3D Flagship CPU Processor & Protective Geodesic Dome Simulation.
 * Scroll-reactive exploded processor slabs beneath an armored geodesic glass dome
 * deflecting incoming adversarial vectors.
 */
export function AasHeroCanvas({
  // Retained in signature for caller compatibility
  mode: _mode = "hardened",
}: {
  mode?: LatticeMode;
  hybrid?: boolean;
}) {
  void _mode;
  return (
    <div className="relative flex flex-col items-center">
      <div className="relative h-[23rem] w-full sm:h-[29rem] lg:h-[34rem]">
        <AasOpticalViewport
          kind="hero"
          ariaLabel="Application processor under a protective geodesic dome deflecting incoming exploit probes"
          buttonTone="adaptive"
          canvasClassName="[mask-image:radial-gradient(ellipse_66%_69%_at_center,#000_70%,transparent)]"
        />
      </div>
    </div>
  );
}
