import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import StageHeader from "../components/StageHeader";
import useStageScroll from "../hooks/useStageScroll";
import data from "../data/website-content.json";

gsap.registerPlugin(ScrambleTextPlugin);

const SCRAMBLE = "01<>/{}#_";
const pad = (n) => String(n).padStart(2, "0");

// Project index: one big row per project, a screenshot preview follows the
// cursor on hover. Fits one screen; the case study opens on click.
function PageProjects() {
  const navigate = useNavigate();
  const { projects } = data;
  const rootRef = useRef(null);
  const previewRef = useRef(null);
  const leaving = useRef(false);
  const [active, setActive] = useState(null);
  const [tapped, setTapped] = useState(null); // touch: the row fills before leaving

  useEffect(() => {
    const root = rootRef.current;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .fromTo(".stage-curtain",
          { scaleY: 1, transformOrigin: "top" },
          { scaleY: 0, duration: 0.8, ease: "expo.inOut" })
        .from(".stage-head > *", { opacity: 0, y: 10, stagger: 0.08, duration: 0.6 }, "-=0.3")
        .from(".work-line", { scaleX: 0, transformOrigin: "left", stagger: 0.07, duration: 1.1, ease: "expo.inOut" }, "-=0.5")
        .from(".work-title-inner", { yPercent: 110, stagger: 0.07, duration: 1 }, "<0.25")
        .from(".work-row .work-index, .work-row .work-meta, .work-row .work-arrow",
          { opacity: 0, stagger: 0.02, duration: 0.6 }, "<0.2");

      // preview follows the pointer (desktop only)
      const preview = previewRef.current;
      gsap.set(preview, { xPercent: -50, yPercent: -50 });
      const xTo = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3.out" });
      const yTo = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3.out" });
      const rTo = gsap.quickTo(preview, "rotation", { duration: 0.8, ease: "power3.out" });
      let lastX = 0;
      const onMove = (e) => {
        xTo(e.clientX);
        yTo(e.clientY);
        rTo(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.4)); // tilt with speed
        lastX = e.clientX;
      };
      window.addEventListener("mousemove", onMove);
      return () => window.removeEventListener("mousemove", onMove);
    }, root);
    return () => ctx.revert();
  }, []);

  const leave = (to) => {
    if (leaving.current) return;
    leaving.current = true;
    setActive(null);
    const root = rootRef.current;
    const up = to === "/explore";
    gsap.timeline({ onComplete: () => navigate(to) })
      .to(root.querySelectorAll(".work-title-inner"), {
        yPercent: up ? 110 : -110, stagger: 0.03, duration: 0.45, ease: "power3.in",
      })
      .to(root.querySelectorAll(".stage-head, .work-index, .work-meta, .work-arrow, .work-line"), {
        opacity: 0, duration: 0.3, ease: "power2.in",
      }, 0)
      .fromTo(root.querySelector(".stage-curtain"),
        { scaleY: 0, transformOrigin: up ? "top" : "bottom" },
        { scaleY: 1, duration: 0.6, ease: "expo.inOut" }, 0.2);
  };

  // up: back to the chooser · down: next section
  useStageScroll({ onUp: () => leave("/explore"), onDown: () => leave("/about") });

  const onEnter = (i, e) => {
    setActive(i);
    const title = e.currentTarget.querySelector(".work-title-inner");
    gsap.to(title, {
      duration: 0.6,
      scrambleText: { text: title.dataset.text, chars: SCRAMBLE, speed: 0.9 },
    });
  };

  return (
    <main className="stage-main" ref={rootRef}>
      <section className="page-work stage-page">
        <StageHeader
          title="my projects"
          onBack={() => leave("/explore")}
          cue={{
            count: `${pad(projects.length)} projects`,
            label: "Next: About me",
            touchLabel: "About me",
            onClick: () => leave("/about"),
            ariaLabel: "Keep scrolling to About me",
          }}
        />

        <ol className={`work-list ${active !== null ? "has-active" : ""}`}>
          {projects.map((p, i) => (
            <li key={p.title} className={`work-row ${active === i ? "is-active" : ""} ${tapped === i ? "is-tapped" : ""}`}>
              <span className="work-line" aria-hidden="true" />
              <a
                href={`/projects/${i}`}
                className="work-link"
                onPointerEnter={(e) => e.pointerType === "mouse" && onEnter(i, e)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                onFocus={(e) => onEnter(i, e)}
                onBlur={() => setActive(null)}
                onClick={(e) => {
                  e.preventDefault();
                  if (leaving.current || tapped !== null) return;
                  if (window.matchMedia("(hover: none)").matches) {
                    setTapped(i);
                    setTimeout(() => leave(`/projects/${i}`), 380);
                  } else {
                    leave(`/projects/${i}`);
                  }
                }}
              >
                <span className="work-index">{pad(i + 1)}</span>
                <h2 className="work-title">
                  <span className="work-title-inner" data-text={p.title}>{p.title}</span>
                </h2>
                <span className="work-meta">
                  <span>{p.tech}</span>
                  <span>{p.uiux}</span>
                </span>
                <span className="work-arrow" aria-hidden="true">→</span>
              </a>
            </li>
          ))}
          <li className="work-row work-row--end" aria-hidden="true">
            <span className="work-line" />
          </li>
        </ol>
      </section>

      {/* floating screenshot that follows the cursor */}
      <div className={`work-preview ${active !== null ? "is-visible" : ""}`} ref={previewRef} aria-hidden="true">
        <div className="work-preview-frame">
          {projects.map((p, i) => (
            <div key={p.title} className={`work-shot ${active === i ? "is-active" : ""}`}>
              <span className="work-shot-fallback">{p.title}</span>
              <img src={p.image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />
            </div>
          ))}
        </div>
      </div>

      <div className="stage-curtain" aria-hidden="true" />
    </main>
  );
}

export default PageProjects;
