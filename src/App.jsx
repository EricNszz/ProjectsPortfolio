
import "./styles/global.css";

import { lazy, Suspense, useEffect, useState } from "react";

import ExperienceChart from "./components/ExperienceChart.jsx";
import UniversityProject from "./components/projects/UniversityProject.jsx";
import EnergyProject from "./components/projects/EnergyProject";
import SettlementProject from "./components/projects/SettlementProject";

const HeroVisualization = lazy(() =>
  import("./components/HeroVisualization.jsx")
);

function App() {
  const [contactVisible, setContactVisible] = useState(false);

  const [isDesktop, setIsDesktop] = useState(
    () => window.matchMedia("(min-width: 901px)").matches
  );

  // Rileva desktop e mobile
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 901px)");

    const handleViewportChange = (event) => {
      setIsDesktop(event.matches);
    };

    mediaQuery.addEventListener("change", handleViewportChange);

    return () => {
      mediaQuery.removeEventListener("change", handleViewportChange);
    };
  }, []);

  // Gestione visibilità dei contatti
  useEffect(() => {
    const contactSection = document.querySelector("#contact");

    if (!contactSection) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setContactVisible(entry.isIntersecting);
      },
      { threshold: 0.6 }
    );

    observer.observe(contactSection);

    return () => observer.disconnect();
  }, []);

  return (
    <main id="top">

      <nav
        className={`fixed-contact ${contactVisible ? "contact-visible" : ""}`}
        aria-label="Contact links"
      >
        <span>GET IN TOUCH</span>

        <a href="mailto:eric.nasazzi@gmail.com" aria-label="Send an email">
          <svg
            className="fixed-contact-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 7 9-7" />
          </svg>
          <span className="fixed-contact-label">EMAIL</span>
        </a>

        <a
          href="https://www.linkedin.com/in/eric-nasazzi/"
          target="_blank"
          rel="noreferrer"
          aria-label="Connect on LinkedIn"
        >
          <svg
            className="fixed-contact-icon fixed-contact-linkedin"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.23 0Z" />
          </svg>
          <span className="fixed-contact-label">LINKEDIN</span>
        </a>
      </nav>

      {/* INTRODUZIONE */}
      <section className="hero">

        <div className="hero-content">

          <div className="hero-copy">
            <p className="eyebrow">
              DATA ANALYST · FINANCIAL ANALYTICS
            </p>

            <h1>
              Eric<br />
              Nasazzi<span className="name-accent" aria-hidden="true" />
            </h1>

            <p className="hero-description">
              Turning scattered data into clear visual stories.
            </p>
          </div>

          {isDesktop && (
            <Suspense fallback={null}>
              <HeroVisualization />
            </Suspense>
          )}

          <a href="#journey" className="scroll-link">
            EXPLORE MY WORK ↓
          </a>

        </div>

        <div className="hero-footer"></div>

      </section>

      {/* PERCORSO PROFESSIONALE */}
      <section id="journey" className="journey">
        <p className="eyebrow">01 — PROFESSIONAL JOURNEY</p>

        <h2>
          Six years.
          <br />
          Three industries.
        </h2>

        <p className="hero-description"></p>

        <ExperienceChart />
      </section>

      {/* PROJECTS */}
      <section id="projects" className="projects">

        <p className="eyebrow">02 — PROJECTS</p>

        <div className="projects-intro">
          <h2>
            Experience translated
            <br />
            into applications<span>.</span>
          </h2>

          <p className="section-description">
            Three industries. Three distinct challenges. Projects at the
            intersection of business knowledge, data analytics and
            interactive application development.
          </p>
        </div>

        <div className="projects-list">

          {/* PROJECT 01 — EDUCATION */}
          <article id="project-education" className="project-item">
            <UniversityProject />
          </article>

          {/* PROJECT 02 — UTILITIES */}
          <article id="project-utilities" className="project-item">
            <EnergyProject />
          </article>

          {/* PROJECT 03 — SETTLEMENT */}
          <article id="project-settlement" className="project-item">
            <SettlementProject />
          </article>

        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="contact">

        <p className="eyebrow">03 — GET IN TOUCH</p>

        <div className="contact-content">

          <h2>
            Let's start a<br />conversation<span>.</span>
          </h2>

          <p className="section-description">
            Interested in data, analytics and building meaningful digital
            experiences. Feel free to get in touch.
          </p>

          <div className="contact-links">

            <a href="mailto:eric.nasazzi@gmail.com" className="contact-link">
              <span className="contact-link-label">EMAIL</span>

              <span className="contact-link-value">
                eric.nasazzi@gmail.com

                <svg
                  className="contact-link-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 7 9-7" />
                </svg>
              </span>
            </a>

            <a
              href="https://www.linkedin.com/in/eric-nasazzi/"
              target="_blank"
              rel="noreferrer"
              className="contact-link"
            >
              <span className="contact-link-label">LINKEDIN</span>

              <span className="contact-link-value">
                Connect on LinkedIn

                <svg
                  className="contact-link-icon"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.23 0Z" />
                </svg>
              </span>
            </a>

          </div>
        </div>

        <div className="contact-footer">
          <span>ERIC NASAZZI</span>
          <a href="#top">BACK TO TOP ↑</a>
          <span>© 2026</span>
        </div>

      </section>

    </main>
  );
}

export default App;
