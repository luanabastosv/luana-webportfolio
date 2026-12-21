import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import gsap from "gsap";
import StageHeader from "../components/StageHeader";
import data from "../data/website-content.json";

const pad = (n) => String(n).padStart(2, "0");

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "process", label: "Process" },
  { key: "focus", label: "Focus" },
  { key: "learned", label: "Learned" },
];

// Full-page captures live in /projects/ as name.webp (1200w) + name@2x.webp (2400w),
// so retina screens get a sharp page; older single prints are used as they are.
const srcSetOf = (src) => {
  if (!src.includes("/projects/")) return undefined;
  const base = src.replace(/\.(jpe?g|png|webp)$/, "");
  return `${base}.webp 1200w, ${base}@2x.webp 2400w`;
};
const SIZES_FRAME = "(max-width: 849px) 90vw, 50vw";
const SIZES_VIEWER = "(max-width: 849px) 100vw, min(1280px, 84vw)";

const hostOf = (url) => {
  try {
    const u = new URL(url);
    return (u.host + u.pathname).replace(/^www\./, "").replace(/\/$/, "");
  } catch { return url; }
};

// Remount per project so the intro plays again on prev / next
function PageSingleProject() {
  const { id } = useParams();
  return <ProjectCase key={id} index={Number(id)} />;
}

function ProjectCase({ index }) {
  const navigate = useNavigate();
  const { projects } = data;
  const project = projects[index];
  const total = projects.length;
  const next = (index + 1) % total;

  const rootRef = useRef(null);
  const leaving = useRef(false);
  const [tab, setTab] = useState(0);
  const [shot, setShot] = useState(0);
  const [missing, setMissing] = useState({});
  const shots = project ? (project.images?.length ? project.images : [project.image]) : [];
  const swipeX = useRef(null);
  const swipeY = useRef(null);
  const screenRef = useRef(null);
  const viewerRef = useRef(null);
  const windowRef = useRef(null);
  const scrollRef = useRef(null);
  const viewerProgressRef = useRef(null);
  const [viewing, setViewing] = useState(false);
  const viewingRef = useRef(false); // includes the opening / closing animation
  const busy = useRef(false);

  const stepShot = (d) => setShot((s) => (s + d + shots.length) % shots.length);

  useEffect(() => {
    if (!project) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .fromTo(".stage-curtain",
          { scaleY: 1, transformOrigin: "top" },
          { scaleY: 0, duration: 0.8, ease: "expo.inOut" })
        .from(".stage-head > *", { opacity: 0, y: 10, stagger: 0.08, duration: 0.6 }, "-=0.3")
        .from(".case-title-inner", { yPercent: 110, duration: 1.1 }, "-=0.5")
        .from(".case-kicker, .case-tabs, .case-panel, .case-meta > *", { opacity: 0, y: 14, stagger: 0.06, duration: 0.8 }, "<0.2")
        .from(".case-browser", { clipPath: "inset(100% 0 0 0)", duration: 1.2, ease: "expo.inOut" }, 0.5)
        .from(".case-shot.is-active img", { scale: 1.15, transformOrigin: "50% 0", duration: 1.6 }, "<0.2");
    }, rootRef);
    return () => ctx.revert();
  }, [project]);

  const leave = (to, dir = "down") => {
    if (leaving.current) return;
    leaving.current = true;
    const root = rootRef.current;
    gsap.timeline({ onComplete: () => navigate(to) })
      .to(root.querySelectorAll(".case-title-inner"), { yPercent: -110, duration: 0.45, ease: "power3.in" })
      .to(root.querySelectorAll(".stage-head, .case-kicker, .case-tabs, .case-panel, .case-meta, .case-browser"), {
        opacity: 0, duration: 0.3, ease: "power2.in",
      }, 0)
      .fromTo(root.querySelector(".stage-curtain"),
        { scaleY: 0, transformOrigin: dir === "up" ? "top" : "bottom" },
        { scaleY: 1, duration: 0.6, ease: "expo.inOut" }, 0.2);
  };

  // back = wherever the visitor came from (the list if they landed here directly)
  const goBack = () => leave(window.history.state?.idx > 0 ? -1 : "/projects", "up");

  // ── Viewer: the screenshot lifts out of the frame into a large window,
  //    drops the theme tint and scrolls like the real site ──
  const targetRect = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (vw < 850) return { left: 20, top: 72, width: vw - 40, height: vh - 72 - 20 };
    const width = Math.min(1280, vw * 0.84);
    const height = vh * 0.8;
    return { left: (vw - width) / 2, top: vh * 0.12, width, height };
  };

  const openViewer = () => {
    if (viewingRef.current || busy.current || leaving.current) return;
    viewingRef.current = true;
    busy.current = true;
    setViewing(true);
    const from = screenRef.current.getBoundingClientRect();
    const to = targetRect();
    scrollRef.current.scrollTop = 0;
    viewerProgressRef.current?.style.setProperty("--p", 0);
    gsap.timeline({ defaults: { ease: "expo.inOut" }, onComplete: () => { busy.current = false; } })
      .set(viewerRef.current, { visibility: "visible" })
      .set(windowRef.current, { left: from.left, top: from.top, width: from.width, height: from.height })
      .set(screenRef.current, { opacity: 0 })
      .fromTo(".viewer-backdrop", { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power2.out" }, 0)
      .to(windowRef.current, { ...to, duration: 0.9 }, 0)
      .fromTo(".viewer-tint", { opacity: 0.42 }, { opacity: 0, duration: 0.8, ease: "power2.inOut" }, 0.35)
      .fromTo(".viewer-bar > *", { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.5, ease: "power3.out" }, 0.6)
      .fromTo(".viewer-progress", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.7);
  };

  // reset: back to page 1 once closed (used when the visitor scrolled through every page)
  const closeViewer = ({ reset = false } = {}) => {
    if (!viewingRef.current || busy.current) return;
    busy.current = true;
    const to = screenRef.current.getBoundingClientRect();
    gsap.timeline({
      defaults: { ease: "expo.inOut" },
      onComplete: () => {
        gsap.set(viewerRef.current, { visibility: "hidden" });
        gsap.set(screenRef.current, { opacity: 1 });
        viewingRef.current = false;
        busy.current = false;
        setViewing(false);
        if (reset) setShot(0);
      },
    })
      .to(".viewer-bar > *, .viewer-progress", { opacity: 0, duration: 0.25, ease: "power2.in" }, 0)
      .to(scrollRef.current, { scrollTop: 0, duration: 0.7, ease: "power3.inOut" }, 0)
      .to(".viewer-tint", { opacity: 0.42, duration: 0.6, ease: "power2.inOut" }, 0.1)
      .to(windowRef.current, { left: to.left, top: to.top, width: to.width, height: to.height, duration: 0.8 }, 0.15)
      .to(".viewer-backdrop", { opacity: 0, duration: 0.6, ease: "power2.in" }, 0.25);
  };

  // viewer scroll progress
  const onViewerScroll = (e) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    viewerProgressRef.current?.style.setProperty("--p", max > 0 ? el.scrollTop / max : 1);
  };

  // load every page of the project up front, so switching never shows an empty window
  useEffect(() => {
    shots.forEach((src) => {
      const img = new Image();
      img.sizes = SIZES_VIEWER;
      const set = srcSetOf(src);
      if (set) img.srcset = set;
      img.src = src;
    });
  }, [project]); // eslint-disable-line react-hooks/exhaustive-deps

  // Changing page inside the viewer works like the site's own page changes:
  // a curtain in the theme colour wipes up, the page swaps behind it, and the
  // curtain lifts away showing the new page from its top.
  const curtainRef = useRef(null);
  const curtainLabelRef = useRef(null);
  const pendingReveal = useRef(false);
  const viewerStep = (d) => {
    if (busy.current) return;
    busy.current = true;
    const nextShot = (shot + d + shots.length) % shots.length;
    if (curtainLabelRef.current) {
      curtainLabelRef.current.textContent = `${pad(nextShot + 1)} / ${pad(shots.length)}`;
    }
    gsap.timeline()
      .fromTo(curtainRef.current,
        { scaleY: 0, transformOrigin: d > 0 ? "bottom" : "top" },
        { scaleY: 1, duration: 0.55, ease: "expo.inOut" })
      .fromTo(curtainLabelRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3 }, "-=0.15")
      .add(() => {
        pendingReveal.current = true;
        setShot(nextShot);
      });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!viewingRef.current || !el) return;
    el.scrollTop = 0;
    viewerProgressRef.current?.style.setProperty("--p", 0);
    if (!pendingReveal.current) return;
    pendingReveal.current = false;
    const img = el.querySelector("img");
    const reveal = () => gsap.timeline({ onComplete: () => { busy.current = false; } })
      .to(curtainLabelRef.current, { opacity: 0, duration: 0.2 }, 0.15)
      .to(curtainRef.current, { scaleY: 0, transformOrigin: "top", duration: 0.6, ease: "expo.inOut" }, 0.2);
    if (img && !img.complete) img.addEventListener("load", reveal, { once: true });
    else reveal();
  }, [shot]);

  // The page never scrolls. Scrolling down anywhere opens the viewer; once
  // open, scrolling anywhere moves the site, and pulling up past its top closes it.
  const atEnd = () => {
    if (shot < shots.length - 1) viewerStep(1);
    else closeViewer({ reset: true });
  };
  const actions = useRef({});
  actions.current = { openViewer, closeViewer, atEnd };
  useEffect(() => {
    const sc = () => scrollRef.current;
    const maxOf = (el) => el.scrollHeight - el.clientHeight;
    let target = null;
    let pull = 0;
    let push = 0;
    let cool = 0; // ignore leftover momentum right after a page change

    const onWheel = (e) => {
      if (e.ctrlKey || leaving.current) return;
      const el = sc();
      const insideScroll = el && el.contains(e.target);
      if (!viewingRef.current) {
        e.preventDefault();
        if (e.deltaY > 8) actions.current.openViewer();
        return;
      }
      if (busy.current) { e.preventDefault(); return; }
      // pulling up while already at the top closes the viewer
      if (e.deltaY < 0 && el.scrollTop <= 0) {
        e.preventDefault();
        pull += -e.deltaY;
        if (pull > 140) { pull = 0; actions.current.closeViewer(); }
        return;
      }
      pull = 0;
      // pushing on past the bottom: next page of the project, or back out after the last
      if (e.deltaY > 0 && el.scrollTop >= maxOf(el) - 1) {
        e.preventDefault();
        if (Date.now() < cool) return;
        push += e.deltaY;
        if (push > 220) { push = 0; cool = Date.now() + 900; actions.current.atEnd(); }
        return;
      }
      push = 0;
      if (insideScroll) return; // native scrolling over the site
      e.preventDefault();
      target = gsap.utils.clamp(0, maxOf(el), (target ?? el.scrollTop) + e.deltaY);
      gsap.to(el, {
        scrollTop: target, duration: 0.6, ease: "power3.out", overwrite: true,
        onComplete: () => { target = null; },
      });
    };

    let sx = null, sy = null, ty = null, lastT = 0, v = 0, startTop = 0, startEnd = false, inside = false;
    const onTouchStart = (e) => {
      const el = sc();
      sx = e.touches[0].clientX;
      sy = ty = e.touches[0].clientY;
      lastT = e.timeStamp;
      v = 0;
      inside = !!(el && el.contains(e.target));
      startTop = el ? el.scrollTop : 0;
      startEnd = el ? el.scrollTop >= maxOf(el) - 1 : false;
      if (el && viewingRef.current && !inside) gsap.killTweensOf(el);
    };
    const onTouchMove = (e) => {
      if (sy === null) return;
      const el = sc();
      const x = e.touches[0].clientX, y = e.touches[0].clientY;
      if (!viewingRef.current) {
        e.preventDefault(); // the page stays put
        if (sy - y > 40 && Math.abs(sy - y) > Math.abs(sx - x)) {
          sy = null;
          actions.current.openViewer();
        }
        return;
      }
      if (busy.current) { e.preventDefault(); return; }
      // drag down from the very top: close
      if (startTop <= 0 && el.scrollTop <= 0 && y - sy > 80) {
        e.preventDefault();
        sy = null;
        actions.current.closeViewer();
        return;
      }
      // drag up from the very bottom: next page, or back out after the last
      if (startEnd && el.scrollTop >= maxOf(el) - 1 && sy - y > 80) {
        e.preventDefault();
        sy = null;
        actions.current.atEnd();
        return;
      }
      if (inside) return; // native scroll inside the site
      e.preventDefault();
      const dy = ty - y;
      el.scrollTop += dy;
      v = dy / Math.max(1, e.timeStamp - lastT);
      ty = y;
      lastT = e.timeStamp;
    };
    const onTouchEnd = () => {
      const el = sc();
      if (viewingRef.current && !inside && el && Math.abs(v) > 0.2 && sy !== null) {
        gsap.to(el, {
          scrollTop: gsap.utils.clamp(0, maxOf(el), el.scrollTop + v * 320),
          duration: 0.9, ease: "power3.out", overwrite: true,
        });
      }
      sx = sy = ty = null;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  // keys: ↓ / space opens the viewer, ← → change shots inside it, Esc closes / goes back
  const keys = useRef(null);
  keys.current = (e) => {
    if (viewingRef.current) {
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowRight" && shots.length > 1) viewerStep(1);
      if (e.key === "ArrowLeft" && shots.length > 1) viewerStep(-1);
      return;
    }
    if (e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); openViewer(); }
    if (e.key === "ArrowRight") leave(`/projects/${next}`);
    if (e.key === "Escape") goBack();
  };
  useEffect(() => {
    const onKey = (e) => keys.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // swap the text panel with a quick fade
  const panelRef = useRef(null);
  const selectTab = (i) => {
    if (i === tab) return;
    gsap.to(panelRef.current, {
      opacity: 0, y: 8, duration: 0.18, ease: "power2.in",
      onComplete: () => {
        setTab(i);
        gsap.fromTo(panelRef.current, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" });
      },
    });
  };

  if (!project) {
    return (
      <main className="stage-main">
        <section className="page-case stage-page">
          <StageHeader title="project not found" onBack={() => navigate("/projects")} />
        </section>
      </main>
    );
  }

  const current = TABS[tab].key;

  // phones show the title on two lines: break after the comma, else the first space
  const cut = project.title.includes(",") ? project.title.indexOf(",") + 1 : project.title.indexOf(" ");
  const titleA = cut > 0 ? project.title.slice(0, cut).trim() : project.title;
  const titleB = cut > 0 ? project.title.slice(cut).trim() : "";

  return (
    <main className="stage-main" ref={rootRef}>
      <section className="page-case stage-page">
        <StageHeader
          title="my projects"
          onBack={goBack}
          right={
            <div className="case-pager" role="navigation" aria-label="Other projects">
              <span className="case-pager-count">{pad(index + 1)} / {pad(total)}</span>
              <button onClick={() => leave(`/projects/${next}`)} aria-label={`Next: ${projects[next].title}`}>
                Next project →
              </button>
            </div>
          }
        />

        <div className="case-body">
          {/* ── Text side ── */}
          <div className="case-info">
            <div className="case-top">
              <p className="case-kicker">Project {pad(index + 1)}</p>
              <h2 className="case-title">
                <span className="case-title-inner">
                  {titleA}{titleB && <> <br className="title-br" />{titleB}</>}
                </span>
              </h2>
            </div>

            <div className="case-reader">
              <div className="case-tabs" role="tablist" aria-label="Project details">
                {TABS.map((t, i) => (
                  <button
                    key={t.key}
                    role="tab"
                    id={`case-tab-${t.key}`}
                    aria-selected={tab === i}
                    aria-controls="case-panel"
                    className={tab === i ? "is-active" : ""}
                    onClick={() => selectTab(i)}
                  >
                    <span className="tab-index">{pad(i + 1)}</span>
                    {t.label}
                  </button>
                ))}
              </div>

              <div
                className="case-panel"
                id="case-panel"
                role="tabpanel"
                aria-labelledby={`case-tab-${current}`}
                ref={panelRef}
              >
                {current === "learned" ? (
                  <ul className="case-learned">
                    {project.learned.map((l) => (
                      <li key={l}>{l.trim()}</li>
                    ))}
                  </ul>
                ) : (
                  <p dangerouslySetInnerHTML={{ __html: project.overview[tab] ?? "" }} />
                )}
              </div>
            </div>

            <dl className="case-meta">
              <div>
                <dt>Development</dt>
                <dd>{project.tech}</dd>
              </div>
              <div>
                <dt>Design</dt>
                <dd>{project.uiux}</dd>
              </div>
            </dl>
          </div>

          {/* ── Visual side: a tinted preview; scrolling opens the viewer ── */}
          <div className="case-browser">
            <div className="case-browser-bar">
              {shots.length > 1 && (
                <ShotNav shot={shot} count={shots.length} onStep={stepShot} />
              )}
              <button type="button" className="case-view-hint" onClick={openViewer}>
                <span className="hint-chevron" aria-hidden="true">
                  <svg viewBox="0 0 16 16"><path d="M3.5 6 8 10.5 12.5 6" /></svg>
                </span>
                <span className="view-long">Scroll to view the full site</span>
                <span className="view-short">Scroll to view site</span>
              </button>
            </div>
            <div className="case-frame">
            <div
              className="case-screen"
              ref={screenRef}
              onClick={openViewer}
              onTouchStart={(e) => {
                swipeX.current = e.touches[0].clientX;
                swipeY.current = e.touches[0].clientY;
              }}
              onTouchEnd={(e) => {
                if (swipeX.current === null || shots.length < 2) return;
                const dx = e.changedTouches[0].clientX - swipeX.current;
                const dy = e.changedTouches[0].clientY - swipeY.current;
                swipeX.current = null;
                // a sideways swipe changes the shot
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) stepShot(dx < 0 ? 1 : -1);
              }}
            >
              {shots.map((src, i) => (
                <span
                  key={src}
                  className={`case-shot ${i === shot ? "is-active" : i < shot ? "is-before" : "is-after"}`}
                >
                  {missing[src] ? (
                    <span className="case-screen-fallback">{project.title}</span>
                  ) : (
                    <img
                      src={src}
                      srcSet={srcSetOf(src)}
                      sizes={SIZES_FRAME}
                      alt={i === shot ? `${project.title} screenshot ${i + 1}` : ""}
                      loading={i === 0 ? "eager" : "lazy"}
                      onError={() => setMissing((m) => ({ ...m, [src]: true }))}
                    />
                  )}
                </span>
              ))}
              {/* phones: the scroll cue is a small tag on the screenshot */}
              <span className="case-tag" aria-hidden="true">
                <svg viewBox="0 0 16 16"><path d="M3.5 6 8 10.5 12.5 6" /></svg>
                Scroll to view
              </span>
              <span className="case-progress" aria-hidden="true">
                {shots.map((src, i) => (
                  <i key={src} className={i === shot ? "is-active" : ""} />
                ))}
              </span>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Viewer: the site, big, true colours, over a blurred page ── */}
      <div className="case-viewer" ref={viewerRef} aria-hidden={!viewing}>
        <div className="viewer-backdrop" onClick={() => closeViewer()} />
        <div
          className="viewer-window"
          ref={windowRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title}, full site`}
        >
          <div className="viewer-bar">
            {shots.length > 1 ? (
              <ShotNav shot={shot} count={shots.length} onStep={viewerStep} />
            ) : <span />}
            {project.link && (
              <a className="viewer-url" href={project.link} target="_blank" rel="noopener noreferrer" tabIndex={viewing ? 0 : -1}>
                <span className="url-text">{hostOf(project.link)}</span> <span aria-hidden="true">↗</span>
              </a>
            )}
            <button type="button" className="viewer-close" onClick={() => closeViewer()} aria-label="Close" tabIndex={viewing ? 0 : -1}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
          </div>
          <div className="viewer-scroll" ref={scrollRef} onScroll={onViewerScroll}>
            {!missing[shots[shot]] && <img src={shots[shot]} srcSet={srcSetOf(shots[shot])} sizes={SIZES_VIEWER} alt={`${project.title}, full page`} />}
          </div>
          <span className="viewer-tint" aria-hidden="true" />
          <span className="viewer-curtain" ref={curtainRef} aria-hidden="true">
            <span className="curtain-label" ref={curtainLabelRef} />
          </span>
          <span className="viewer-progress" aria-hidden="true"><i ref={viewerProgressRef} /></span>
        </div>
      </div>

      <div className="stage-curtain" aria-hidden="true" />
    </main>
  );
}

function ShotNav({ shot, count, onStep }) {
  return (
    <div className="case-shot-nav" role="group" aria-label="Screenshots">
      <button type="button" onClick={(e) => { e.stopPropagation(); onStep(-1); }} aria-label="Previous screenshot">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
      </button>
      <span className="case-shot-count" aria-live="polite">
        {pad(shot + 1)}<span className="sep">/</span>{pad(count)}
      </span>
      <button type="button" onClick={(e) => { e.stopPropagation(); onStep(1); }} aria-label="Next screenshot">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
      </button>
    </div>
  );
}

export default PageSingleProject;
