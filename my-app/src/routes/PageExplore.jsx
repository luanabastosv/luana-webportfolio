import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import StageHeader from "../components/StageHeader";
import useStageScroll from "../hooks/useStageScroll";

gsap.registerPlugin(ScrambleTextPlugin);

const paths = [
  {
    id: "experience",
    to: "/experience",
    index: "01",
    title: ["My", "Experience"],
    desc: "Where I've worked and what I built there.",
    tag: "./experience",
  },
  {
    id: "projects",
    to: "/projects",
    index: "02",
    title: ["My", "Projects"],
    desc: "Selected work in front-end and UI/UX.",
    tag: "./projects",
  },
  {
    id: "about",
    to: "/about",
    index: "03",
    title: ["Get to", "know me"],
    desc: "The person behind the code.",
    tag: "./about",
  },
];

const SCRAMBLE = "01<>/{}#_";
// where "keep scrolling" leads: the first panel
const FIRST_PATH = paths[0].to;

function PageExplore() {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const leaving = useRef(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.fromTo(".stage-curtain",
          { scaleY: 1, transformOrigin: "top" },
          { scaleY: 0, duration: 0.8, ease: "expo.inOut" })
        .from(".stage-head > *", { opacity: 0, y: 10, stagger: 0.08, duration: 0.6 }, "-=0.3")
        .from(".explore-panel", { yPercent: 18, opacity: 0, stagger: 0.1, duration: 1 }, "-=0.5")
        .from(".panel-title-inner", { yPercent: 110, stagger: 0.1, duration: 1 }, "<0.1");

      gsap.utils.toArray(".panel-title-inner").forEach((el, i) => {
        tl.to(el, {
          duration: 0.9,
          scrambleText: { text: el.dataset.text, chars: SCRAMBLE, speed: 0.5 },
        }, 0.9 + i * 0.1);
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const onEnter = (e) => {
    e.currentTarget.querySelectorAll(".panel-title-inner").forEach((line) => {
      gsap.to(line, {
        duration: 0.6,
        scrambleText: { text: line.dataset.text, chars: SCRAMBLE, speed: 0.8 },
      });
    });
  };

  // Leave without a chosen panel (scroll, keys, back button)
  const leave = (to) => {
    if (leaving.current) return;
    leaving.current = true;
    const root = rootRef.current;
    gsap.timeline({ onComplete: () => navigate(to) })
      .to(root.querySelectorAll(".explore-panel, .stage-head"), {
        opacity: 0, y: to === "/" ? 20 : -20, duration: 0.35, ease: "power2.in",
      })
      .fromTo(root.querySelector(".stage-curtain"),
        { scaleY: 0, transformOrigin: to === "/" ? "top" : "bottom" },
        { scaleY: 1, duration: 0.6, ease: "expo.inOut" }, 0.15);
  };

  // Scroll flow: up goes back home, down carries on to the first path
  useStageScroll({ onUp: () => leave("/"), onDown: () => leave(FIRST_PATH) });

  const go = (e, to) => {
    e.preventDefault();
    if (leaving.current) return;
    leaving.current = true;
    const root = rootRef.current;
    const panel = e.currentTarget;
    const others = [...root.querySelectorAll(".explore-panel")].filter((p) => p !== panel);
    // touch has no hover: fill the chosen panel first, so the tap reads as a choice
    const touch = window.matchMedia("(hover: none)").matches;
    if (touch) panel.classList.add("is-picked");
    gsap.timeline({ onComplete: () => navigate(to) })
      .to(others, { opacity: 0, duration: 0.35, ease: "power2.in" })
      .to(root.querySelectorAll(".stage-head"), { opacity: 0, duration: 0.3 }, 0)
      .fromTo(root.querySelector(".stage-curtain"),
        { scaleY: 0, transformOrigin: "bottom" },
        { scaleY: 1, duration: 0.6, ease: "expo.inOut" }, touch ? 0.5 : 0.2);
  };

  return (
    <main className="stage-main" ref={rootRef}>
      <section className="page-explore stage-page">
        <StageHeader
          title="choose where to start"
          onBack={() => leave("/")}
          cue={{
            count: "02 / 03",
            label: "Keep scrolling",
            onClick: () => leave(FIRST_PATH),
            ariaLabel: "Keep scrolling to My Experience",
          }}
        />

        <div className="explore-panels" role="navigation" aria-label="Choose a section">
          {paths.map((p) => (
            <a
              key={p.id}
              href={p.to}
              className="explore-panel"
              // a real mouse gets the hover scramble; a finger gets it on press
              onPointerEnter={(e) => e.pointerType === "mouse" && onEnter(e)}
              onPointerDown={(e) => {
                if (e.pointerType === "mouse") return;
                e.currentTarget.classList.add("is-pressed");
                onEnter(e);
              }}
              onPointerUp={(e) => {
                const el = e.currentTarget;
                setTimeout(() => { if (!leaving.current) el.classList.remove("is-pressed"); }, 400);
              }}
              onPointerCancel={(e) => e.currentTarget.classList.remove("is-pressed")}
              onClick={(e) => go(e, p.to)}
            >
              <div className="panel-top">
                <span className="panel-index">{p.index}</span>
                <span className="panel-tag">{p.tag}</span>
              </div>

              <div className="panel-bottom">
                {/* always two lines, so every card has the same rhythm */}
                <h2 className="panel-title" aria-label={p.title.join(" ")}>
                  {p.title.map((line) => (
                    <span key={line} className="panel-title-line" aria-hidden="true">
                      <span className="panel-title-inner" data-text={line}>{line}</span>
                    </span>
                  ))}
                </h2>
                <div className="panel-foot">
                  <p className="panel-desc">{p.desc}</p>
                  <span className="panel-arrow">→</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      <div className="stage-curtain" aria-hidden="true" />
    </main>
  );
}

export default PageExplore;
