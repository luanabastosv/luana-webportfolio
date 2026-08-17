import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import projectsData from "../data/website-content.json";
import { Code2, Film, ShoppingBag, Compass, ChevronLeft, ChevronRight } from "lucide-react";

const ICONS = [Code2, Film, ShoppingBag, Compass];

function PageProjects() {
  const navigate = useNavigate();
  const { projects } = projectsData;
  const carouselRef = useRef(null);

  // pinned = clicked and stays open; hovered = temporary on mouse over
  const [pinned,  setPinned]  = useState(null);
  const [hovered, setHovered] = useState(null);

  const active = hovered ?? pinned;

  // Close pinned when clicking outside the carousel
  useEffect(() => {
    function onOutside(e) {
      if (carouselRef.current && !carouselRef.current.contains(e.target)) {
        setPinned(null);
      }
    }
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const goPrev = () => {
    if (pinned === null) return;
    setPinned((p) => (p - 1 + projects.length) % projects.length);
  };
  const goNext = () => {
    if (pinned === null) return;
    setPinned((p) => (p + 1) % projects.length);
  };

  return (
    <main>
      <section className="page-projects">

        <div className="projects-header">
          <span className="projects-label">Selected work</span>
          <h2>Projects</h2>
        </div>

        <div className="projects-carousel-wrapper" ref={carouselRef}>
        <div className="projects-carousel">
          {projects.map((project, i) => {
            const Icon     = ICONS[i] ?? Code2;
            const num      = String(i + 1).padStart(2, "0") + ".";
            const isActive = active === i;

            return (
              <div
                key={i}
                className={`carousel-card ${isActive ? "is-active" : ""}`}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setPinned(i)}
              >
                {/* Number — always top-left */}
                <span className="card-number">{num}</span>

                {/* Image — fixed size, only visible when open */}
                <div className="card-image">
                  <img src={project.image} alt={project.title} />
                </div>

                {/* Footer — always anchored to bottom */}
                <div className="card-footer">
                  <div className="card-identity">
                    <div className="card-icon">
                      <Icon size={20} strokeWidth={1.5} />
                    </div>
                    <h3>{project.title}</h3>
                  </div>
                  <div className="card-details">
                    <p dangerouslySetInnerHTML={{ __html: project.overview[0] }} />
                    <div className="card-tech">
                      {project.tech.split("+").map((t) => (
                        <span key={t}>{t.trim()}</span>
                      ))}
                    </div>
                  </div>
                  <button
                    className="view-btn"
                    onClick={(e) => { e.stopPropagation(); navigate(`/projects/${i}`); }}
                  >
                    <span>View project</span>
                    <span className="view-arrow">
                      <span className="view-line" />→
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

          <div className="carousel-nav">
            <button className="nav-btn" onClick={goPrev} disabled={pinned === null} aria-label="Previous">
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <span className="nav-count">
              {pinned !== null
                ? `${String(pinned + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`
                : `— / ${String(projects.length).padStart(2, "0")}`}
            </span>
            <button className="nav-btn" onClick={goNext} disabled={pinned === null} aria-label="Next">
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>

      </section>
    </main>
  );
}

export default PageProjects;
