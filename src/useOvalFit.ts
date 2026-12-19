import { useEffect, useState } from "react";
import { drawnBox, fitInOval, type OvalFit } from "./menu";

const MEASURE_SIZE = 200; // the drawing is looked at at this size at most, which is plenty to find its edges
const cache = new Map<string, OvalFit | null>();

/** Loads a drawing and measures it, so it can be sized and centred in the paper's oval. Null until measured. */
function measure(src: string): Promise<OvalFit | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const shrink = Math.min(1, MEASURE_SIZE / Math.max(image.naturalWidth, image.naturalHeight));
      const width = Math.max(1, Math.round(image.naturalWidth * shrink));
      const height = Math.max(1, Math.round(image.naturalHeight * shrink));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) return resolve(null);
      context.drawImage(image, 0, 0, width, height);
      const drawn = drawnBox(context.getImageData(0, 0, width, height).data, width, height);
      resolve(drawn && fitInOval(drawn, { width, height }));
    };
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

/** Where to put the drawing `src` inside the oval (null while it is being measured, or if it cannot be). */
export function useOvalFit(src: string | undefined): OvalFit | null {
  const [fit, setFit] = useState<OvalFit | null>(() => (src ? (cache.get(src) ?? null) : null));

  useEffect(() => {
    if (!src) return setFit(null);
    const known = cache.get(src);
    if (known !== undefined) return setFit(known);
    let current = true;
    void measure(src).then((result) => {
      cache.set(src, result);
      if (current) setFit(result);
    });
    return () => {
      current = false;
    };
  }, [src]);

  return fit;
}
