import { Link } from "react-router-dom";
import World from "../game/Scene/World.jsx";

export default function Home() {
  return (
    <main className="home">
      <header className="topbar">
        <Link className="brand" to="/" aria-label="Vertex Rush home">
          <span className="brand-mark">V</span>
          <span>
            VERTEX<span className="brand-light">RUSH</span>
          </span>
        </Link>
        <div className="status">
          <i /> SYSTEM ONLINE <span>BUILD 0.1.0</span>
        </div>
        <button className="icon-button" aria-label="Settings" title="Settings">
          ☷
        </button>
      </header>
      <section className="hero-layout">
        <div className="hero-copy">
          <p className="eyebrow">
            <span>01</span> / THE COURSE IS YOURS
          </p>
          <h1>
            MOVE
            <br />
            <em>BEYOND</em>
            <br />
            LIMITS<span className="period">.</span>
          </h1>
          <p className="intro">
            A new dimension of competition.
            <br />
            Find your line. Beat the clock. Own the skyline.
          </p>
          <div className="actions">
            <Link className="button primary" to="/lobby">
              CREATE ROOM <span>↗</span>
            </Link>
            <Link className="button secondary" to="/lobby">
              JOIN WITH CODE <span>＋</span>
            </Link>
          </div>
          <div className="coming-note">
            <span>01</span>
            <p>
              Private races for up to 8 runners
              <br />
              <b>NETWORK PLAY IN DEVELOPMENT</b>
            </p>
          </div>
        </div>
        <div className="scene-panel">
          <World />
          <div className="scene-caption">
            <span>01 — THE ASCENT</span>
            <span>ENVIRONMENT PREVIEW</span>
          </div>
        </div>
      </section>
      <footer className="footer">
        <span>© 2025 VERTEX RUSH</span>
        <span>
          BUILT FOR THE BOLD <b>◆</b>
        </span>
        <span>PHASE 01 / FOUNDATION</span>
      </footer>
    </main>
  );
}
