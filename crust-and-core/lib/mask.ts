import type { CSSProperties } from "react";
/** Feathers all four edges of a product photo so it melts into its flavor's background colour. */
export const photoMask: CSSProperties = {
  maskImage: "linear-gradient(to right, transparent 0, #000 24%, #000 76%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 22%, #000 72%, transparent 100%)",
  maskComposite: "intersect", WebkitMaskImage: "linear-gradient(to right, transparent 0, #000 24%, #000 76%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 22%, #000 72%, transparent 100%)", WebkitMaskComposite: "source-in",
};
