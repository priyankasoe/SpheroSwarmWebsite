import { useEffect, useRef } from "react";
import { createSwarmSimulation } from "./simulation.js";
import teamPhotoSpring2025 from "./media/TeamPhotoSpring2025.png";
import cadImage from "./media/CAD.png";
import sprayPaintingImage from "./media/SprayPainting.png";
import debuggingImage from "./media/Debugging.png";
import testingImage from "./media/Testing.png";
import controlsWorkingImage from "./media/ControlsWorking.png";

function SwarmCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const simulation = createSwarmSimulation(canvas, { nSpheros: 24, speed: 1.7 });

    return () => simulation.destroy();
  }, []);

  return <canvas className="hero-canvas" ref={canvasRef} />;
}

const galleryImages = [
  { src: teamPhotoSpring2025, alt: "Team meeting during spring 2025 planning." },
  { src: cadImage, alt: "CAD layout for the display grid." },
  { src: sprayPaintingImage, alt: "Spray painting hardware components." },
  { src: debuggingImage, alt: "Debugging the robot control system." },
  { src: testingImage, alt: "Testing swarm movement on the grid." },
  { src: controlsWorkingImage, alt: "Controls team working on connectivity." }
];

const subteams = [
  {
    title: "Controls",
    summary: "Low-level control, Bluetooth coordination, and reliable swarm connectivity.",
    focus: ["Real-time command streaming", "Calibration workflows", "Robot safety constraints"]
  },
  {
    title: "Algorithms",
    summary: "Path planning, position correction, and dynamic bonding logic.",
    focus: ["Grid-aware routing", "Error correction", "Bond formation rules"]
  },
  {
    title: "Perception",
    summary: "Tracking, identification, and state estimation for every robot.",
    focus: ["Object tracking", "ID recovery", "State fusion"]
  },
  {
    title: "Hardware",
    summary: "Designing and building the grid display for the live demo.",
    focus: ["Modular field design", "Lighting + power", "Robust field assembly"]
  }
];

const steps = [
  {
    title: "Random Diffusion",
    text: "Monomers wander on the grid with stochastic motion to emulate thermal energy."
  },
  {
    title: "Proximity Detection",
    text: "When two monomers enter a bonding radius, their states are updated."
  },
  {
    title: "Bond Formation",
    text: "Connected pairs form chains that continue moving while preserving links."
  },
  {
    title: "Chain Growth",
    text: "Clusters grow as new monomers collide and attach, revealing step-growth kinetics."
  }
];

const milestones = [
  {
    date: "Now",
    title: "Simulation + Control Stack",
    detail: "Validating swarm behaviors in simulation while refining robot control APIs."
  },
  {
    date: "Next",
    title: "Perception Pipeline",
    detail: "Finalize tracking accuracy and improve ID recovery during collisions."
  },
  {
    date: "Soon",
    title: "Hardware Grid Build",
    detail: "Fabricate the full display field and integrate lighting + calibration."
  }
];

export default function App() {
  return (
    <div className="page">
      <SwarmCanvas />
      <header className="hero" id="top">
        <div className="hero-overlay" />
        <nav className="nav">
          <div className="logo">Sphero Swarm</div>
          <div className="nav-links">
            <a href="#overview">Overview</a>
            <a href="#process">Process</a>
            <a href="#teams">Subteams</a>
            <a href="#media">Media</a>
            <a href="#timeline">Timeline</a>
            <a href="#contact">Contact</a>
          </div>
        </nav>
        <div className="hero-content">
          <p className="eyebrow">Polymer step-growth, brought to life</p>
          <h1>Swarm robotics for step-growth polymerization</h1>
          <p className="lead">
            Sphero Swarm is a living visualization of polymer formation. Twenty-plus spherical robots
            roam, collide, and bond to reveal how monomers form chains in real time.
          </p>
          <div className="hero-actions">
            <a className="button" href="#overview">Explore the project</a>
            <a className="ghost" href="#media">Watch the simulation</a>
          </div>
        </div>
        <div className="scroll-hint">Scroll to explore</div>
      </header>

      <section className="section overview" id="overview">
        <div className="section-header">
          <h2>Project Overview</h2>
          <p>
            We are building a physical demonstration of polymer step-growth using a swarm of Sphero robots.
            Each robot represents a monomer, and together they illustrate how random motion leads to bonding,
            chain formation, and emergent structures.
          </p>
          <p>
            The project is supervised by Professor Severin Schneebli.{" "}
            <a
              href="https://www.chem.purdue.edu/people/profile/sschneeb.html"
              target="_blank"
              rel="noreferrer"
            >
              Learn more about his work
            </a>
            .
          </p>
        </div>
        <div className="overview-grid">
          <div className="overview-card">
            <h3>Goal</h3>
            <p>Make molecular-scale kinetics tangible with a mesmerizing robotic display.</p>
          </div>
          <div className="overview-card">
            <h3>Scale</h3>
            <p>20+ robots moving on a programmable grid with adaptive behaviors.</p>
          </div>
          <div className="overview-card">
            <h3>Impact</h3>
            <p>Connect chemistry, robotics, and computation through a shared visual language.</p>
          </div>
        </div>
      </section>

      <section className="section process" id="process">
        <div className="section-header">
          <h2>How It Works</h2>
          <p>
            We map step-growth polymerization into swarm behaviors. Robots behave like monomers, and bonding
            rules encode the chemistry.
          </p>
        </div>
        <div className="steps">
          {steps.map((step, index) => (
            <div className="step" key={step.title}>
              <div className="step-index">0{index + 1}</div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
        <div className="process-note">
          <h3>Algorithm-Powered Visualization</h3>
          <p>
            The background animation is driven by our simulation algorithm. Each monomer follows grid-based
            motion, checks nearby neighbors, and bonds into shared chains when they enter a proximity radius.
            Bonded groups move as a unit, revealing the emergent structure of step-growth polymerization.
          </p>
        </div>
      </section>

      <section className="section teams" id="teams">
        <div className="section-header">
          <h2>Subteams</h2>
          <p>Four specialized crews are building the swarm from the ground up.</p>
        </div>
        <div className="team-grid">
          {subteams.map((team) => (
            <article className="team-card" key={team.title}>
              <h3>{team.title}</h3>
              <p>{team.summary}</p>
              <ul>
                {team.focus.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="section media" id="media">
        <div className="section-header">
          <h2>Simulation Media</h2>
          <p>Here is the current simulation that guides the physical demo.</p>
        </div>
        <div className="media-grid">
          <div className="media-frame">
            <video src="/simulation.mp4" controls preload="metadata" />
          </div>
          <div className="media-notes">
            <h3>What you are seeing</h3>
            <p>
              Random diffusion transitions into bonding events when robots enter a proximity threshold. Chains
              preserve their links while still roaming, echoing the dynamics of step-growth polymerization.
            </p>
            <p>
              As the project progresses, this simulation will inform the real swarm behaviors and hardware
              constraints.
            </p>
          </div>
        </div>
        <div className="media-carousel" aria-label="Team media gallery">
          <div className="media-track">
            {[...galleryImages, ...galleryImages].map((image, index) => (
              <figure className="media-card" key={`${image.src}-${index}`}>
                <img src={image.src} alt={image.alt} loading="lazy" />
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section timeline" id="timeline">
        <div className="section-header">
          <h2>Current Progress</h2>
          <p>We are actively iterating across software, perception, and hardware.</p>
        </div>
        <div className="timeline-grid">
          {milestones.map((item) => (
            <div className="timeline-card" key={item.title}>
              <div className="timeline-date">{item.date}</div>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section contact" id="contact">
        <div className="section-header">
          <h2>Get Involved</h2>
          <p>
            Interested in swarm robotics, chemistry visualization, or building the hardware display? Join
            Purdue Autonomous Robotics Club (ARC) and hop into the Sphero Swarm channels to get involved.
          </p>
        </div>
        <div className="contact-panel">
          <div>
            <h3>Join the ARC Discord</h3>
            <p>Introduce yourself in the Sphero Swarm channels to meet the team.</p>
          </div>
          <a
            className="button"
            href="https://discord.gg/kST5eQC3"
            target="_blank"
            rel="noreferrer"
          >
            Join the Discord
          </a>
        </div>
      </section>

      <footer className="footer">
        <p>© 2026 Sphero Swarm.</p>
      </footer>
    </div>
  );
}
