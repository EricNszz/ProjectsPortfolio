
import "./styles/global.css";
import ExperienceChart from "./components/ExperienceChart.jsx";
import UniversityProject from "./components/projects/UniversityProject.jsx";
import { useEffect, useState } from "react";
import EnergyProject from "./components/projects/EnergyProject";
import SettlementProject from "./components/projects/SettlementProject";
import HeroVisualization from "./components/HeroVisualization.jsx";


function App() {
  const [contactVisible, setContactVisible] = useState(false);

useEffect(() => {
  const contactSection = document.querySelector("#contact");

  if (!contactSection) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      setContactVisible(entry.isIntersecting);
    },
    { threshold: 0.6}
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

    <a href="mailto:eric.nasazzi@gmail.com">
      Email ↗
    </a>

    <a
      href="https://www.linkedin.com/in/eric-nasazzi/"
      target="_blank"
      rel="noreferrer"
    >
      LinkedIn ↗
    </a>
  </nav>
      {/* INTRODUZIONE */}
      <section className="hero">
        <nav className="navigation">
          <span>EN — PORTFOLIO</span>
        </nav>

       <div className="hero-content">
  <div className="hero-copy">
    <p className="eyebrow">DATA ANALYST · FINANCIAL ANALYTICS</p>

   <h1>
  Eric<br />
  Nasazzi<span className="name-accent" aria-hidden="true" />
</h1>

    <p className="hero-description">
      Turning scattered data into clear visual stories.
    </p>


    <a href="#journey" className="scroll-link">
      EXPLORE MY WORK ↓
    </a>
  </div>

  <HeroVisualization />
</div>

        <div className="hero-footer">
          
        </div>
      </section>

      {/* PERCORSO PROFESSIONALE */}
      <section id="journey" className="journey">
        <p className="eyebrow">01 — PROFESSIONAL JOURNEY</p>

        <h2>
          Six years.
          <br />
          Three industries.
        </h2>

        <p className="hero-description">
  
</p>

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
      Three industries. Three distinct challenges. Projects at the intersection of business knowledge, data analytics and interactive application development.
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
    <h2>Let's start a<br />conversation<span>.</span></h2>

    <p className="section-description">
      Interested in data, analytics and building meaningful digital experiences.
      Feel free to get in touch.
    </p>

    <div className="contact-links">
      <a href="mailto:eric.nasazzi@gmail.com">
        <span>EMAIL</span>
        <span>eric.nasazzi@gmail.com ↗</span>
      </a>

      <a
        href="https://www.linkedin.com/in/eric-nasazzi/"
        target="_blank"
        rel="noreferrer"
      >
        <span>LINKEDIN</span>
        <span>Connect on LinkedIn ↗</span>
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
