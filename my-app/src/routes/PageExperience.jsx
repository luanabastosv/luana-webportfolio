import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";

// Placeholder page ("in progress"), used by /experience and, for now, /about.
function PageExperience({ tag = "[ 01 ] ./experience", title = "My Experience", status = "Timeline in progress" }) {
  const navigate = useNavigate();
  const rootRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline()
        .fromTo(".stage-curtain",
          { scaleY: 1, transformOrigin: "top" },
          { scaleY: 0, duration: 0.8, ease: "expo.inOut" })
        .from(".experience-soon > *", { opacity: 0, y: 16, stagger: 0.1, duration: 0.8, ease: "expo.out" }, "-=0.3");
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <main className="stage-main" ref={rootRef}>
      <section className="page-experience">
        <div className="experience-soon">
          <p className="soon-tag">{tag}</p>
          <h1>{title}</h1>
          <p className="soon-text">{status}<span className="blink">_</span></p>
          <button className="experience-back" onClick={() => navigate("/explore")}>
            ← back to paths
          </button>
        </div>
      </section>
      <div className="stage-curtain" aria-hidden="true" />
    </main>
  );
}

export default PageExperience;
