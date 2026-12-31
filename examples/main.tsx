import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Background,
  Frame,
  type BackgroundVariant,
  type FrameVariant,
  type Tone,
} from "../src/index.ts";
import "../src/styles.css";
import "./demo.css";

const FRAMES: FrameVariant[] = ["corners", "octagon", "lines"];
const TONES: Tone[] = ["info", "arcane", "reward", "success", "danger"];
const BACKGROUNDS: BackgroundVariant[] = ["grid", "lines", "none"];
const THEMES = ["neon", "dark", "light"] as const;

function Demo() {
  const [theme, setTheme] = useState<(typeof THEMES)[number]>("neon");
  const [run, setRun] = useState(0);
  return (
    <Background
      className={`page theme-${theme}`}
      data-sys-theme={theme === "light" ? "light" : "dark"}
    >
      <main>
        <h1>System</h1>
        <p className="muted">Lot 1: tokens, Frame and Background.</p>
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
        </div>

        <h2>Frame: variants</h2>
        <div className="grid" key={run}>
          {FRAMES.map((variant) => (
            <Frame key={variant} variant={variant} animate className="card" data-testid={variant}>
              <h3>{variant}</h3>
              <p className="muted">Drawn once, then still.</p>
              <a href="#top">A link inside</a>
            </Frame>
          ))}
        </div>

        <h2>Frame: tones</h2>
        <div className="grid">
          {TONES.map((tone) => (
            <Frame key={tone} tone={tone} className="card low" data-testid={`tone-${tone}`}>
              <h3>{tone}</h3>
            </Frame>
          ))}
        </div>

        <h2>Frame: long content</h2>
        <Frame variant="octagon" tone="reward" className="card" data-testid="long">
          <p>{"AVeryLongWordWithoutAnySpace".repeat(6)}</p>
        </Frame>

        <h2>Background: variants</h2>
        <div className="grid">
          {BACKGROUNDS.map((variant) => (
            <Background
              key={variant}
              variant={variant}
              className="sample"
              data-testid={`bg-${variant}`}
            >
              {variant}
            </Background>
          ))}
        </div>
      </main>
    </Background>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("missing #root");
createRoot(root).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
