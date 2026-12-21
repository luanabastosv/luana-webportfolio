import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import data from "../data/website-content.json";

gsap.registerPlugin(SplitText, ScrambleTextPlugin);

function PageHome() {
  const home = data.homepage;
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const leaving = useRef(false);
  const charsRef = useRef([]);
  const goToWorkRef = useRef(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const ctx = gsap.context(() => {
      const split = new SplitText(".hero-title", { type: "chars", mask: "chars", charsClass: "char" });
      charsRef.current = split.chars;

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      // "hey," slides in from the left, then "call me lu." from the right
      const vw = window.innerWidth;
      tl.from(".title-a", { x: -vw * 0.35, opacity: 0, duration: 1.3 })
        .from(".title-a .char", { opacity: 0, stagger: 0.05, duration: 0.6, ease: "power2.out" }, "<")
        .from(".title-b", { x: vw * 0.35, opacity: 0, duration: 1.3 }, "-=0.6")
        .from(".title-b .char", { opacity: 0, stagger: { each: 0.035, from: "end" }, duration: 0.6, ease: "power2.out" }, "<")
        .from(".hero-rule", { scaleX: 0, transformOrigin: "left", duration: 1.2, ease: "expo.inOut" }, "-=0.9")
        .from(".hero-bottom > *", { opacity: 0, y: 16, stagger: 0.08, duration: 0.8 }, "-=0.6")
        .from(".hero-role", { opacity: 0, y: 8, duration: 0.8 }, "-=0.6")
        .from(".hero-hint", { opacity: 0, y: -10, duration: 0.8 }, "-=0.5");

      // the photo pops in once the title has landed
      tl.from(".hero-photo", {
        scale: 0, rotate: -25, opacity: 0, duration: 0.9, ease: "back.out(1.8)",
      }, 1.5);

      // Orb drifts towards the pointer
      const orb = root.querySelector(".home-orb");
      const xTo = gsap.quickTo(orb, "x", { duration: 1.6, ease: "power3.out" });
      const yTo = gsap.quickTo(orb, "y", { duration: 1.6, ease: "power3.out" });
      const onMove = (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        xTo(nx * 160);
        yTo(ny * 120);
      };

      // No real scroll on this page: a scroll / swipe / arrow down moves on to the chooser
      let touchY = null;
      const onWheel = (e) => { if (e.deltaY > 25) goToWorkRef.current(); };
      const onTouchStart = (e) => { touchY = e.touches[0].clientY; };
      const onTouchEnd = (e) => {
        if (touchY !== null && touchY - e.changedTouches[0].clientY > 60) goToWorkRef.current();
        touchY = null;
      };
      const onKey = (e) => {
        if (e.key === "ArrowDown" || e.key === "PageDown") goToWorkRef.current();
      };

      // no pointer to follow on touch: the orb drifts on its own
      if (window.matchMedia("(hover: none)").matches) {
        gsap.to(orb, { x: 70, duration: 7, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.to(orb, { y: -90, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1 });
      }

      window.addEventListener("mousemove", onMove);
      window.addEventListener("wheel", onWheel, { passive: true });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      window.addEventListener("keydown", onKey);
      return () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchend", onTouchEnd);
        window.removeEventListener("keydown", onKey);
      };
    }, root);

    return () => ctx.revert();
  }, []);

  const goToWork = () => {
    if (leaving.current) return;
    leaving.current = true;
    const root = rootRef.current;
    gsap.timeline({ onComplete: () => navigate("/explore") })
      .to(charsRef.current, {
        yPercent: -110, stagger: 0.02, duration: 0.5, ease: "power3.in",
      })
      .to(root.querySelectorAll(".hero-photo, .hero-role, .hero-bottom, .hero-hint"), {
        opacity: 0, y: -12, duration: 0.35, ease: "power2.in",
      }, 0)
      .fromTo(root.querySelector(".stage-curtain"),
        { scaleY: 0, transformOrigin: "bottom" },
        { scaleY: 1, duration: 0.6, ease: "expo.inOut" }, 0.25);
  };
  goToWorkRef.current = goToWork;

  const scrollHint = (
    <button className="hero-hint" onClick={goToWork} aria-label="Explore my work">
      <span className="hint-count">01 / 03</span>
      <span className="hint-track" aria-hidden="true" />
      <span className="hint-icon" aria-hidden="true"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" /></svg></span>
      <span className="hint-label"><span className="hint-desktop">Scroll</span><span className="hint-touch">Swipe up</span> to explore</span>
    </button>
  );

  return (
    <main className="stage-main" ref={rootRef}>
      <section className="page-home is-centered">
        <div className="home-orb" aria-hidden="true" />

        <div className="home-hero">

          <div className="hero-name-row">
            <div className="hero-title-wrap">
              <h1 className="hero-title">
                <span className="title-a">hey,</span>{" "}
                <span className="title-b">call me <strong>Lu.</strong></span>
              </h1>
              <span
                className="hero-photo"
                onPointerDown={(e) => {
                  // touch easter egg: the photo bounces when tapped
                  if (e.pointerType === "mouse") return;
                  gsap.timeline()
                    .to(e.currentTarget, { scale: 1.18, rotate: -14, duration: 0.18, ease: "power2.out" })
                    .to(e.currentTarget, { scale: 1, rotate: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" });
                }}
              >
                <img src="/assets/images/luana-avatar.jpg" alt="Luana Bastos" />
              </span>
            </div>

            {/* phones: the job title, since the bottom block is hidden there */}
            <p className="hero-role">Front-end dev <span aria-hidden="true">·</span> UI/UX designer</p>

            {scrollHint}
          </div>

          <div className="hero-bottom-wrap">

          <div className="hero-rule" aria-hidden="true" />

          <div className="hero-bottom">
            <div className="hero-bottom-left">
              <p>Front-End Developer &amp;<br />UI/UX Designer.</p>
            </div>
            <div className="hero-bottom-right">
              <p dangerouslySetInnerHTML={{ __html: home.description[0] }} />
            </div>
          </div>
          </div>
        </div>
      </section>

      <div className="stage-curtain" aria-hidden="true" />
    </main>
  );
}

export default PageHome;
