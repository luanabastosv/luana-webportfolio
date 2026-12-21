import { useEffect, useRef } from "react";

// Full-screen "stage" pages move by gesture instead of scrolling:
// wheel / swipe / arrow keys call onDown or onUp. Input is ignored for a
// moment after mount so the gesture that brought us here doesn't fire again.
export default function useStageScroll({ onUp, onDown, delay = 1100 }) {
  const handlers = useRef({ onUp, onDown });
  handlers.current = { onUp, onDown };

  useEffect(() => {
    const readyAt = performance.now() + delay;
    const ready = () => performance.now() > readyAt;
    const fire = (dir) => {
      if (!ready()) return;
      const fn = dir > 0 ? handlers.current.onDown : handlers.current.onUp;
      if (fn) fn();
    };

    // an element marked data-stage-scroll scrolls on its own first; the page
    // only moves once it is already at the edge in that direction
    const canScroll = (el, dir) => {
      const box = el?.closest?.("[data-stage-scroll]");
      if (!box || box.scrollHeight <= box.clientHeight + 1) return false;
      return dir > 0
        ? box.scrollTop + box.clientHeight < box.scrollHeight - 1
        : box.scrollTop > 0;
    };

    // the wheel listener is passive, so the inner area may already have
    // scrolled to its edge when we look; wait until it has been still a moment
    let innerScrollAt = 0;
    const onInnerScroll = (e) => {
      if (e.target?.closest?.("[data-stage-scroll]")) innerScrollAt = performance.now();
    };

    let touchY = null, touchTarget = null, touchCould = false;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < 25 || canScroll(e.target, e.deltaY)) return;
      if (e.target?.closest?.("[data-stage-scroll]") && performance.now() - innerScrollAt < 600) return;
      fire(e.deltaY);
    };
    const onTouchStart = (e) => {
      touchY = e.touches[0].clientY;
      touchTarget = e.target;
      // remember whether the inner area could still scroll when the swipe began
      touchCould = { down: canScroll(touchTarget, 1), up: canScroll(touchTarget, -1) };
    };
    const onTouchEnd = (e) => {
      if (touchY === null) return;
      const dy = touchY - e.changedTouches[0].clientY;
      touchY = null;
      if (Math.abs(dy) <= 60) return;
      if ((dy > 0 && touchCould.down) || (dy < 0 && touchCould.up)) return;
      fire(dy);
    };
    const onKey = (e) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") fire(1);
      if (e.key === "ArrowUp" || e.key === "PageUp") fire(-1);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("scroll", onInnerScroll, { passive: true, capture: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onInnerScroll, { capture: true });
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [delay]);
}
