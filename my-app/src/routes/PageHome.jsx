import data from "../data/website-content.json";
import { Link } from "react-router-dom";

function PageHome() {
  const home = data.homepage;

  return (
    <main>
      <section className="page-home">

        <div className="home-orb" aria-hidden="true" />

        {/* ── Full-viewport hero ────────────────── */}
        <div className="home-hero">

          <div className="hero-name-block">
            <h1>hey, call me <strong>Lu.</strong></h1>
          </div>

          <div className="hero-bottom">
            <div className="hero-bottom-left">
              <p>Front-End Developer &amp;<br />UI/UX Designer.</p>
            </div>

            <Link to="/projects" className="hero-bottom-cta">
              <span>See my work</span>
              <span className="line-arrow">→</span>
            </Link>

            <div className="hero-bottom-right">
              <p dangerouslySetInnerHTML={{ __html: home.description[0] }} />
            </div>
          </div>

        </div>

        {/* ── CTA list ─────────────────────────── */}
        <nav className="cta-list" aria-label="navigation">
          <Link to="/projects" className="cta-item">
            <span className="cta-label">See my projects</span>
            <span className="cta-arrow">→</span>
          </Link>
          <Link to="/about" className="cta-item">
            <span className="cta-label">Get to know me</span>
            <span className="cta-arrow">→</span>
          </Link>
          <a href="mailto:luanabastosveras@gmail.com" className="cta-item">
            <span className="cta-label">Let's talk!</span>
            <span className="cta-arrow">→</span>
          </a>
        </nav>

        {/* ── Terminal ─────────────────────────── */}
        <div className="home-content-text">
          <div className="terminal-header">
            <span className="terminal-dots">
              <span /><span /><span />
            </span>
            <span className="terminal-tab">profile.txt</span>
          </div>
          <div className="terminal-body">
            {home.description
              .filter((p) => p !== "&nbsp;")
              .map((p, i) => (
                <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
              ))}
          </div>
        </div>

      </section>
    </main>
  );
}

export default PageHome;
