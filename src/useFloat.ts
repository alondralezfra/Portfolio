import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

const DURATION = 1600;
const EASING = "cubic-bezier(0.45, 0, 0.25, 1)";
/** A section much taller than it is wide (Our Story on a phone) shows only its top on the wall. */
const TALL = 1.2;
const WALL_SHAPE = 0.72;
/** An open drawing is sized to the room there is above the counter, within these limits (smaller would be hard to read). */
const OPEN_SCALE = { min: 0.65, max: 1.35 };
const counterHeight = () => document.documentElement.style.getPropertyValue("--counter-height");

/**
 * Moves one section between its spot on the wall and the middle of the screen. It is the same element in both places, so
 * what floats towards the visitor is gone from the wall until it floats back. Both places are worked out from where the layout
 * puts it: open, it is sized to fit above the counter (so it grows when the counter is tucked away); on the wall, it is shrunk
 * and moved over its object (the button `object-<id>` in the room).
 */
export function useFloat(id: string, open: boolean) {
  const station = useRef<HTMLElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const lift = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  const wasOpen = useRef(open);

  const onWall = useCallback(() => {
    const frame = station.current;
    const element = mover.current;
    const object = document.getElementById(`object-${id}`);
    if (!frame || !element || !object) return "none";

    element.style.removeProperty("--wall-height");
    element.style.removeProperty("margin-bottom");
    const width = element.offsetWidth;
    let height = element.offsetHeight;
    if (height > width * TALL) {
      height = width * WALL_SHAPE;
      element.style.setProperty("--wall-height", `${height}px`);
    }
    const slot = object.getBoundingClientRect();
    const box = frame.getBoundingClientRect();
    const scale = Math.min(slot.width / width, slot.height / height);
    // Scaled about the middle of its top edge, so that it stands on the bottom of its slot.
    const x = slot.left + slot.width / 2 - (box.left + element.offsetLeft + width / 2);
    const y = slot.bottom - height * scale - (box.top + element.offsetTop);
    return `translate(${x}px, ${y}px) scale(${scale})`;
  }, [id]);

  const opened = useCallback(() => {
    const frame = station.current;
    const element = mover.current;
    if (!frame || !element) return "none";

    element.style.removeProperty("--wall-height");
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    const room = frame.clientHeight - element.offsetTop - parseFloat(getComputedStyle(frame).paddingBottom);
    // A plain list, or a board that is one tall column, is for reading: it keeps its size and scrolls.
    const forReading = element.querySelector(".menu-list") !== null || height > width * TALL;
    const fit = Math.min(room / height, frame.clientWidth / width);
    const scale = forReading ? 1 : Math.min(Math.max(fit, OPEN_SCALE.min), OPEN_SCALE.max);
    // So that the section scrolls as far as what is seen, not as far as its unscaled size.
    element.style.marginBottom = `${height * (scale - 1)}px`;
    return `translate(0px, ${Math.max(0, (room - height * scale) / 2)}px) scale(${scale})`;
  }, []);

  /** Puts the section where it now belongs, floating there from where it is on the screen unless motion is reduced. */
  const move = useCallback((from: string, to: string) => {
    const frame = station.current;
    const element = mover.current;
    if (!frame || !element) return;
    element.getAnimations?.().forEach((animation) => animation.cancel());
    element.style.transform = to;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    frame.dataset.flying = "true";
    const flight = element.animate([{ transform: from }, { transform: to }], { duration: DURATION, easing: EASING });
    // A little rise on the way, so it floats and does not just slide.
    lift.current?.animate([{ translate: "0 0" }, { translate: "0 -2.5rem" }, { translate: "0 0" }], { duration: DURATION, easing: "ease-in-out" });
    flight.onfinish = () => delete frame.dataset.flying;
  }, []);

  useLayoutEffect(() => {
    const frame = station.current;
    const element = mover.current;
    if (!frame || !element) return;
    const changed = wasOpen.current !== open;
    wasOpen.current = open;
    openRef.current = open;

    let from = getComputedStyle(element).transform;
    // A section that was scrolled down starts its way back from where it is on the screen.
    if (changed && !open && frame.scrollTop > 0) from = `translate(0px, ${-frame.scrollTop}px) ${from}`;
    element.getAnimations?.().forEach((animation) => animation.cancel());
    if (!open) frame.scrollTop = 0;
    const to = open ? opened() : onWall();
    if (changed) move(from, to);
    else element.style.transform = to;
  }, [open, onWall, opened, move]);

  // Keep it in place when the room is swiped or anything changes size. Tucking the counter away or bringing it back floats an
  // open section to its new size.
  useEffect(() => {
    const element = mover.current;
    const object = document.getElementById(`object-${id}`);
    if (!element || !object) return;
    let counter = counterHeight();
    const follow = () => {
      const counterMoved = counter !== counterHeight();
      counter = counterHeight();
      if (!openRef.current) element.style.transform = onWall();
      else if (counterMoved) {
        const from = getComputedStyle(element).transform;
        element.getAnimations?.().forEach((animation) => animation.cancel());
        move(from, opened());
      } else if (!station.current?.dataset.flying) element.style.transform = opened();
    };
    // A frame later: following changes sizes, which the observer must not do while it is still reporting them.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(follow);
    });
    for (const watched of [element, object, station.current]) if (watched) observer.observe(watched);
    const room = object.closest(".room");
    room?.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      room?.removeEventListener("scroll", follow);
      window.removeEventListener("resize", follow);
    };
  }, [id, onWall, opened, move]);

  return { station, mover, lift };
}
