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

    let touchY = null;
    const onWheel = (e) => { if (Math.abs(e.deltaY) >= 25) fire(e.deltaY); };
    const onTouchStart = (e) => { touchY = e.touches[0].clientY; };
    const onTouchEnd = (e) => {
      if (touchY === null) return;
      const dy = touchY - e.changedTouches[0].clientY;
      touchY = null;
      if (Math.abs(dy) > 60) fire(dy);
    };
    const onKey = (e) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") fire(1);
      if (e.key === "ArrowUp" || e.key === "PageUp") fire(-1);
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [delay]);
}
