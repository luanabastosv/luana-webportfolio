import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import StageHeader from "../components/StageHeader";
import useStageScroll from "../hooks/useStageScroll";
import data from "../data/experience.json";
import ExternalIcon from "../components/ExternalIcon";

gsap.registerPlugin(ScrambleTextPlugin);

const SCRAMBLE = "01<>/{}#_";

const Pills = ({ items }) => (
  <ul className="xp-pills">
    {items.map((t) => <li key={t}>{t}</li>)}
  </ul>
);

// Tiny round flags: where each role is based (helps for roles abroad)
const COUNTRIES = {
  br: "Brazil",
  us: "United States",
  ca: "Canada",
  world: "Worldwide",
};

const FLAG_SHAPES = {
  br: (
    <>
      <rect width="16" height="16" fill="#009C3B" />
      <path d="M1.6 8 8 3.4 14.4 8 8 12.6Z" fill="#FFDF00" />
      <circle cx="8" cy="8" r="3" fill="#002776" />
    </>
  ),
  us: (
    <>
      <rect width="16" height="16" fill="#fff" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} y={i * 2.3} width="16" height="1.15" fill="#B22234" />
      ))}
      <rect width="7.5" height="8.05" fill="#3C3B6E" />
    </>
  ),
  // Canada: just the white maple leaf on red, reads better this small
  ca: (
    <>
      <rect width="16" height="16" fill="#D52B1E" />
      <path d="M8 2 8.9 3.8 9.9 3.3 9.6 6.3 10.8 5.2 11.2 6.1 13 5.7 12.4 7.6 13.2 8 10.2 10.4 10.5 11.4 8.3 11.1 8.3 14 7.7 14 7.7 11.1 5.5 11.4 5.8 10.4 2.8 8 3.6 7.6 3 5.7 4.8 6.1 5.2 5.2 6.4 6.3 6.1 3.3 7.1 3.8Z" fill="#fff" />
    </>
  ),
  world: (
    <>
      <rect width="16" height="16" fill="var(--bkg-color)" />
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <circle cx="8" cy="8" r="6.5" />
        <ellipse cx="8" cy="8" rx="2.8" ry="6.5" />
        <path d="M1.5 8h13M2.6 4.6h10.8M2.6 11.4h10.8" />
      </g>
    </>
  ),
};

const Flag = ({ code }) => (
  <svg className="xp-flag" viewBox="0 0 16 16" role="img" aria-label={COUNTRIES[code]}>
    <title>{COUNTRIES[code]}</title>
    <clipPath id={`xp-flag-${code}`}><circle cx="8" cy="8" r="8" /></clipPath>
    <g clipPath={`url(#xp-flag-${code})`}>{FLAG_SHAPES[code]}</g>
  </svg>
);

// My Experience as a code editor: files on the left (one per role, no
// dates), the open file on the right. Everything on one screen.
function PageMyExperience() {
  const navigate = useNavigate();
  const { items } = data;
  const work = items.filter((x) => !x.education);
  const education = items.filter((x) => x.education);

  const rootRef = useRef(null);
  const docRef = useRef(null);
  const leaving = useRef(false);
  const first = useRef(true);
  const [open, setOpen] = useState(0);

  const item = items[open];
  const paneRef = useRef(null);

  // long files scroll inside the editor: mark the pane when there is more
  // above / below, so the edges fade and a small "more" cue shows
  const updateScroll = () => {
    const doc = docRef.current;
    const pane = paneRef.current;
    if (!doc || !pane) return;
    const max = doc.scrollHeight - doc.clientHeight;
    pane.dataset.above = doc.scrollTop > 4 ? "true" : "false";
    pane.dataset.below = max - doc.scrollTop > 4 ? "true" : "false";
  };

  useLayoutEffect(() => {
    const doc = docRef.current;
    if (doc) doc.scrollTop = 0;
    updateScroll();
    window.addEventListener("resize", updateScroll);
    return () => window.removeEventListener("resize", updateScroll);
  }, [open]);

  const scrollMore = () => {
    const doc = docRef.current;
    if (doc) doc.scrollBy({ top: doc.clientHeight * 0.7, behavior: "smooth" });
  };

  // entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .fromTo(".stage-curtain",
          { scaleY: 1, transformOrigin: "top" },
          { scaleY: 0, duration: 0.8, ease: "expo.inOut" })
        .from(".stage-head > *", { opacity: 0, y: 10, stagger: 0.08, duration: 0.6 }, "-=0.3")
        .from(".xp-editor", { opacity: 0, y: 24, duration: 0.9 }, "<0.1")
        .from(".xp-tree li", { opacity: 0, x: -10, stagger: 0.05, duration: 0.5 }, "<0.3");
    }, rootRef);
    return () => ctx.revert();
  }, []);

  // switching files: lines type in, the title scrambles
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const doc = docRef.current;
    if (!doc) return;
    const ctx = gsap.context(() => {
      gsap.from(".xp-line", { opacity: 0, x: -8, stagger: 0.04, duration: 0.45, ease: "power3.out" });
      const title = doc.querySelector(".xp-title-text");
      if (title) {
        gsap.to(title, { duration: 0.7, scrambleText: { text: title.dataset.text, chars: SCRAMBLE, speed: 0.8 } });
      }
    }, doc);
    return () => ctx.revert();
  }, [open]);

  const leave = (to) => {
    if (leaving.current) return;
    leaving.current = true;
    const root = rootRef.current;
    const up = to === "/explore";
    gsap.timeline({ onComplete: () => navigate(to) })
      .to(root.querySelectorAll(".stage-head, .xp-editor"), { opacity: 0, y: up ? 20 : -20, duration: 0.35, ease: "power2.in" })
      .fromTo(root.querySelector(".stage-curtain"),
        { scaleY: 0, transformOrigin: up ? "top" : "bottom" },
        { scaleY: 1, duration: 0.6, ease: "expo.inOut" }, 0.15);
  };

  // up: back to the chooser · down: next section
  useStageScroll({ onUp: () => leave("/explore"), onDown: () => leave("/projects") });

  const select = (i) => {
    if (i === open) return;
    setOpen(i);
  };

  const fileName = (x) => `${x.slug}.md`;
  const renderFile = (x) => {
    const i = items.indexOf(x);
    return (
      <li key={x.slug}>
        <button
          className={`xp-file ${open === i ? "is-open" : ""}`}
          onClick={() => select(i)}
          aria-current={open === i ? "true" : undefined}
        >
          <span className="xp-file-icon" aria-hidden="true">#</span>
          <span className="xp-file-name">{x.slug}<span className="xp-file-ext">.md</span></span>
          {x.country && <Flag code={x.country} />}
        </button>
      </li>
    );
  };

  return (
    <main className="stage-main" ref={rootRef}>
      <section className="page-xp stage-page">
        <StageHeader
          title="my experience"
          onBack={() => leave("/explore")}
          cue={{
            label: "Next: My projects",
            touchLabel: "Projects",
            onClick: () => leave("/projects"),
            ariaLabel: "Keep scrolling to My projects",
          }}
        />

        <div className="xp-editor">
          {/* files */}
          <div className="xp-tree" role="navigation" aria-label="Experience">
            <p className="xp-tree-head">~/luana</p>
            <p className="xp-folder"><span aria-hidden="true">▾</span> experience</p>
            <ul>{work.map(renderFile)}</ul>
            <p className="xp-folder"><span aria-hidden="true">▾</span> education</p>
            <ul>{education.map(renderFile)}</ul>
          </div>

          {/* open file */}
          <div className="xp-pane" ref={paneRef}>
            <div className="xp-tabbar">
              <span className="xp-tab">{fileName(item)}{item.country && <Flag code={item.country} />}</span>
              <span className="xp-path">~/luana/{item.education ? "education" : "experience"}/{fileName(item)}</span>
            </div>

            <article className="xp-doc" ref={docRef} key={item.slug} data-stage-scroll onScroll={updateScroll}>
              <h2 className="xp-line xp-title">
                <span className="xp-title-row">
                  <span className="xp-md" aria-hidden="true">#</span>
                  <span className="xp-title-text" data-text={item.role}>{item.role}</span>
                </span>
              </h2>

              <p className="xp-line xp-company">
                <span className="xp-md" aria-hidden="true">@</span>
                {(() => {
                  // phones show a shorter company name when there is one
                  const name = item.companyShort ? (
                    <>
                      <span className="xp-company-full">{item.company}</span>
                      <span className="xp-company-short">{item.companyShort}</span>
                    </>
                  ) : item.company;
                  return item.url
                    ? <a href={item.url} target="_blank" rel="noreferrer">{name} <ExternalIcon /></a>
                    : name;
                })()}
              </p>

              {item.country && (
                <p className="xp-line xp-location">
                  <span className="xp-key">based:</span>
                  <Flag code={item.country} />
                  <span>{COUNTRIES[item.country]}</span>
                  {item.workMode && <span className="xp-mode">· {item.workMode}</span>}
                </p>
              )}

              <p className="xp-line xp-summary">
                <span className="xp-md" aria-hidden="true">&gt;</span>
                <span>{item.summary}</span>
              </p>

              {item.projects && item.projects.map((p) => (
                <div className="xp-line xp-project" key={p.name}>
                  <h3 className="xp-project-name">
                    <span className="xp-md" aria-hidden="true">##</span>{p.name}
                  </h3>
                  <p>{p.text}</p>
                  <Pills items={p.stack} />
                </div>
              ))}

              {item.focus && (
                <div className="xp-line xp-field">
                  <span className="xp-key">focus:</span>
                  <Pills items={item.focus} />
                </div>
              )}

              {item.stack && (
                <div className="xp-line xp-field">
                  <span className="xp-key">{item.education ? "learned:" : "stack:"}</span>
                  <Pills items={item.stack} />
                </div>
              )}

              {item.links && (
                <div className="xp-line xp-field">
                  <span className="xp-key">work:</span>
                  <ul className="xp-links">
                    {item.links.map((l) => (
                      <li key={l.label}>
                        {l.to ? (
                          <a href={l.to} onClick={(e) => { e.preventDefault(); leave(l.to); }}>{l.label} →</a>
                        ) : (
                          <a href={l.href} target="_blank" rel="noreferrer">{l.label} <ExternalIcon /></a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>

            <button className="xp-more" onClick={scrollMore} aria-label="Scroll down for more" tabIndex={-1}>
              more <span aria-hidden="true">↓</span>
            </button>

            <div className="xp-status" aria-hidden="true">
              <span>● main</span>
              <span>{open + 1} / {items.length}</span>
              <span>markdown · utf-8</span>
            </div>
          </div>
        </div>
      </section>

      <div className="stage-curtain" aria-hidden="true" />
    </main>
  );
}

export default PageMyExperience;
