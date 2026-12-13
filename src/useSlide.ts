import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { nearestPanelIndex } from "./menu";

export interface SlideProgress {
  scrollLeft: number;
  scrollWidth: number;
  /** How much of the neighbouring sections shows at each side of the section in front, in pixels. */
  peek: number;
}

/**
 * Drives a horizontal scroll-snap strip of panels, each centred in view with its neighbours peeking in at the sides. The
 * active index is the single source of truth: changing it slides the strip there (instantly under reduced motion), and
 * swiping or scrolling the strip reports the panel it settled on. How far the strip has scrolled is reported through
 * `onProgress` so the background can move exactly as far.
 */
export function useSlide(
  count: number,
  index: number,
  onSettle: (index: number) => void,
  onProgress: (progress: SlideProgress) => void,
) {
  const ref = useRef<HTMLDivElement>(null);
  const indexRef = useRef(index);
  const onSettleRef = useRef(onSettle);
  const onProgressRef = useRef(onProgress);
  const arriving = useRef<number | null>(null); // where a programmatic slide is heading
  const settleTimer = useRef<number | undefined>(undefined);
  const arriveTimer = useRef<number | undefined>(undefined);
  const frame = useRef<number | undefined>(undefined);

  useEffect(() => {
    indexRef.current = index;
    onSettleRef.current = onSettle;
    onProgressRef.current = onProgress;
  });

  const panels = useCallback(
    () => Array.from(ref.current?.querySelectorAll<HTMLElement>(":scope > .panel") ?? []),
    [],
  );

  /** The scroll position that puts a panel in the middle of the view. */
  const centredAt = useCallback((panel: HTMLElement, strip: HTMLElement) => {
    const left = panel.offsetLeft + panel.offsetWidth / 2 - strip.clientWidth / 2;
    return Math.min(Math.max(0, left), strip.scrollWidth - strip.clientWidth);
  }, []);

  const report = useCallback(() => {
    const strip = ref.current;
    if (!strip) return;
    const front = panels()[indexRef.current];
    const peek = front ? Math.max(0, (strip.clientWidth - front.offsetWidth) / 2) : 0;
    onProgressRef.current({ scrollLeft: strip.scrollLeft, scrollWidth: strip.scrollWidth, peek });
  }, [panels]);

  const align = useCallback(
    (smooth: boolean) => {
      const strip = ref.current;
      const panel = panels()[indexRef.current];
      if (!strip || !panel) return;
      const left = centredAt(panel, strip);
      if (Math.abs(strip.scrollLeft - left) < 2) {
        report();
        return;
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      arriving.current = left;
      // If the slide is interrupted (for example by a touch) it never arrives; stop waiting after a moment.
      window.clearTimeout(arriveTimer.current);
      arriveTimer.current = window.setTimeout(() => (arriving.current = null), 1500);
      strip.scrollTo({ left, behavior: smooth && !reduce ? "smooth" : "auto" });
    },
    [panels, centredAt, report],
  );

  // First paint: be at the right panel without animating.
  useLayoutEffect(() => {
    align(false);
  }, [align]);

  useEffect(() => {
    align(true);
  }, [index, align]);

  useEffect(() => {
    const onResize = () => align(false);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(settleTimer.current);
      window.clearTimeout(arriveTimer.current);
      if (frame.current !== undefined) window.cancelAnimationFrame(frame.current);
    };
  }, [align]);

  const onScroll = useCallback(() => {
    const strip = ref.current;
    if (!strip) return;

    if (frame.current === undefined) {
      frame.current = window.requestAnimationFrame(() => {
        frame.current = undefined;
        report();
      });
    }

    if (arriving.current !== null && Math.abs(strip.scrollLeft - arriving.current) < 2) arriving.current = null;

    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      if (arriving.current !== null) return; // still heading to the chosen panel; don't report the ones passed on the way
      const centres = panels().map((panel) => panel.offsetLeft + panel.offsetWidth / 2);
      const settled = nearestPanelIndex(centres, strip.scrollLeft + strip.clientWidth / 2);
      if (settled !== indexRef.current && settled < count) onSettleRef.current(settled);
    }, 120);
  }, [count, panels, report]);

  return { ref, onScroll };
}
