
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import PageHome from "../routes/PageHome";
// PageAbout keeps the old About content for the upcoming redesign; /about shows a placeholder for now
// eslint-disable-next-line no-unused-vars
import PageAbout from "../routes/PageAbout";
import PageProjects from "../routes/PageProjects";
import PageSingleProject from "../routes/PageSingleProject";
import PageProposals from "../routes/PageProposals";
import PageExplore from "../routes/PageExplore";
import PageExperience from "../routes/PageExperience";
import PageMyExperience from "../routes/PageMyExperience";
import Nav from "../components/Nav";
import TopBar from "../components/TopBar";
import Footer from "../components/Footer";
import ScrollToTop from "../components/ScrollToTop";
import Loader from "../components/Loader";
import InteractiveBubble from "../components/InteractiveBubble";


// Full-screen "show" pages: no scroll, no footer, own GSAP transitions
const STAGE_ROUTES = ["/", "/explore", "/experience", "/about", "/projects"];
// Stage pages that bring their own one-line header instead of the nav
const BARE_ROUTES = ["/explore", "/projects", "/experience"];

function AppContent() {
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const isCase = location.pathname.startsWith("/projects/");
  const isStage = STAGE_ROUTES.includes(location.pathname) || isCase;
  const isBare = BARE_ROUTES.includes(location.pathname) || isCase;

  useEffect(() => {
    document.documentElement.classList.toggle("is-stage", isStage);
  }, [isStage]);

  useEffect(() => {
    if (isStage) return;
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, [location.pathname, isStage]);

  return (
    <>
      {loading && <Loader />}
      <ScrollToTop />
      <InteractiveBubble />

      <div className={`wrapper${isStage ? " wrapper--stage" : ""}${isBare ? " wrapper--bare" : ""}`}>
        <TopBar />
        {/* the chooser is a focused step: no status line / vibe / menu */}
        {!isBare && <Nav />}

        <div className="wrapper-content">
          <Routes>
            <Route path="/" element={<PageHome />} />
            <Route path="/explore" element={<PageExplore />} />
            <Route path="/experience" element={<PageMyExperience />} />
            <Route
              path="/about"
              element={<PageExperience tag="[ 03 ] ./about" title="Get to know me" status="Page in progress" />}
            />
            <Route path="/projects" element={<PageProjects />} />
            <Route path="/propostas/:id" element={<PageProposals />} />
            <Route path="/projects/:id" element={<PageSingleProject />} />
          </Routes>
        </div>

        {!isStage && <Footer />}
      </div>
    </>
  );
}

function AppRouter() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default AppRouter;
