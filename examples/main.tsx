import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Frame, type FrameVariant, type Tone } from "../src/index.ts";
import "../src/styles.css";
import "./demo.css";

const FRAMES: FrameVariant[] = ["corners", "octagon", "lines"];
const TONES: Tone[] = ["info", "arcane", "reward", "success", "danger"];
const PAGES = ["Overview", "Reports", "Archive"] as const;
const THEMES = ["neon", "dark", "light"] as const;

function Demo() {
  const [theme, setTheme] = useState<(typeof THEMES)[number]>("neon");
  const [run, setRun] = useState(0);
  const [fill, setFill] = useState(true);
  const [pause, setPause] = useState(false);
  const [current, setCurrent] = useState<(typeof PAGES)[number]>("Overview");
  return (
    <div className="page" data-sys-theme={theme}>
      <main>
        <h1>System</h1>
        <p className="muted">Proposal: filled frame and page entrance.</p>
        <div className="toolbar">
          <label>
            Theme{" "}
            <select
              value={theme}
              onChange={(e) => setTheme(THEMES.find((t) => t === e.target.value) ?? "neon")}
            >
              {THEMES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => setRun(run + 1)}>
            Replay entrances
          </button>
          <label className="check">
            <input type="checkbox" checked={fill} onChange={(e) => setFill(e.target.checked)} />
            Fill
          </label>
          <label className="check">
            <input type="checkbox" checked={pause} onChange={(e) => setPause(e.target.checked)} />
            600 ms pause before a page
          </label>
        </div>

        <h2>Page change</h2>
        <nav className="toolbar" aria-label="Demo pages">
          {PAGES.map((page) => (
            <button
              type="button"
              key={page}
              aria-current={page === current ? "page" : undefined}
              onClick={() => setCurrent(page)}
            >
              {page}
            </button>
          ))}
        </nav>
        <Frame
          key={`${current}-${run}`}
          as="section"
          fill={fill}
          animate="page"
          className={pause ? "card screen paused" : "card screen"}
          data-testid="screen"
        >
          <h3>{current}</h3>
          <p className="muted">The frame is drawn first, then the content appears.</p>
          <p>Sample content of the {current.toLowerCase()} page.</p>
          <a href="#screen">A link inside</a>
        </Frame>

        <h2>Frame: variants</h2>
        <div className="grid" key={run}>
          {FRAMES.map((variant) => (
            <Frame
              key={variant}
              variant={variant}
              fill={fill}
              animate
              className="card"
              data-testid={variant}
            >
              <h3>{variant}</h3>
              <p className="muted">Drawn once, then still.</p>
              <a href="#top">A link inside</a>
            </Frame>
          ))}
        </div>

        <h2>Frame: tones</h2>
        <div className="grid">
          {TONES.map((tone) => (
            <Frame
              key={tone}
              tone={tone}
              fill={fill}
              className="card low"
              data-testid={`tone-${tone}`}
            >
              <h3>{tone}</h3>
            </Frame>
          ))}
        </div>

        <h2>Frame: long content</h2>
        <Frame variant="octagon" tone="reward" fill={fill} className="card" data-testid="long">
          <p>{"AVeryLongWordWithoutAnySpace".repeat(6)}</p>
        </Frame>
      </main>
    </div>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("missing #root");
createRoot(root).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
