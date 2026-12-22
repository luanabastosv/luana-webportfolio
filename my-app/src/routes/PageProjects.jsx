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

// the preview uses the same first capture as the project page (not the old
// pre-tinted prints), so it takes the same theme tone there
const shotOf = (p) => (p.images?.length ? p.images[0] : p.image);
const srcSetOf = (src) => {
  if (!src.includes("/projects/")) return undefined;
  const base = src.replace(/\.(jpe?g|png|webp)$/, "");
  return `${base}.webp 1200w, ${base}@2x.webp 2400w`;
};

// Project index: one big row per project; on hover a screenshot preview
// appears on that row's line, at a different spot for each row. Fits one screen; the case study opens on click.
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

      // preview starts centred on itself; onEnter places it per row
      gsap.set(previewRef.current, { xPercent: -50, yPercent: -50 });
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

  // the preview sits on the hovered row's line, at a spot that changes from
  // row to row (alternating sides), clear of the title; it glides between them
  const placePreview = (i, link) => {
    const preview = previewRef.current;
    if (!preview || !link) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = preview.offsetWidth;
    const h = preview.offsetHeight;
    const row = link.getBoundingClientRect();
    const title = link.querySelector(".work-title-inner").getBoundingClientRect();
    const spots = [0.62, 0.8, 0.54, 0.74, 0.66];
    const margin = 32;
    let x = vw * spots[i % spots.length];
    x = Math.max(x, title.right + 40 + w / 2);          // never over the title
    x = Math.min(x, vw - margin - w / 2);               // stay on screen
    const y = gsap.utils.clamp(h / 2 + margin, vh - h / 2 - margin, row.top + row.height / 2);
    const first = preview.dataset.placed !== "true";
    gsap.to(preview, { x, y, duration: first ? 0 : 0.6, ease: "power3.out", overwrite: true });
    preview.dataset.placed = "true";
  };

  const onEnter = (i, e) => {
    setActive(i);
    placePreview(i, e.currentTarget);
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

      {/* screenshot preview, placed on the hovered row */}
      <div className={`work-preview ${active !== null ? "is-visible" : ""}`} ref={previewRef} aria-hidden="true">
        <div className="work-preview-frame">
          {projects.map((p, i) => (
            <div key={p.title} className={`work-shot ${active === i ? "is-active" : ""}`}>
              <span className="work-shot-fallback">{p.title}</span>
              <img src={shotOf(p)} srcSet={srcSetOf(shotOf(p))} sizes="420px" alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />
            </div>
          ))}
        </div>
      </div>

      <div className="stage-curtain" aria-hidden="true" />
    </main>
  );
}

export default PageProjects;
