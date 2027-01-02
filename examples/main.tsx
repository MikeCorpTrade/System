import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button,
  buttonClass,
  Field,
  Frame,
  IconButton,
  Select,
  Tabs,
  type ButtonSize,
  type ButtonVariant,
  type FrameVariant,
  type Tone,
} from "../src/index.ts";
import { DataSections } from "./data.tsx";
import { FormSection } from "./forms.tsx";
import "../src/styles.css";
import "./demo.css";

const FRAMES: FrameVariant[] = ["corners", "octagon", "lines"];
const TONES: Tone[] = ["info", "reward", "success", "danger"];
const BUTTONS: ButtonVariant[] = ["primary", "outline", "ghost", "danger"];
const SIZES: ButtonSize[] = ["sm", "md", "lg"];
const PERIODS = ["Day", "Week", "Month", "Year"] as const;
const PAGES = ["Overview", "Reports", "Archive"] as const;
const THEMES = ["neon", "dark", "light"] as const;

function Demo() {
  const [theme, setTheme] = useState<(typeof THEMES)[number]>("neon");
  const [run, setRun] = useState(0);
  const [fill, setFill] = useState(true);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("Day");
  const [saving, setSaving] = useState(false);
  const [saves, setSaves] = useState(0);
  const [current, setCurrent] = useState<(typeof PAGES)[number]>("Overview");
  return (
    <div className="page" data-sys-theme={theme}>
      <main>
        <h1>System</h1>
        <p className="muted">
          Lot 1: tokens and Frame. Lot 2: Button, IconButton and Tabs. Lot 3: data. Lot 4: forms.
        </p>
        <div className="toolbar settings">
          <Field label="Theme">
            <Select
              value={theme}
              onChange={(e) => setTheme(THEMES.find((t) => t === e.target.value) ?? "neon")}
            >
              {THEMES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Button onClick={() => setRun(run + 1)}>Replay entrances</Button>
          <label className="check">
            <input type="checkbox" checked={fill} onChange={(e) => setFill(e.target.checked)} />
            Fill
          </label>
        </div>

        <h2>Page change</h2>
        <nav className="toolbar" aria-label="Demo pages">
          {PAGES.map((page) => (
            <Button
              key={page}
              variant={page === current ? "outline" : "ghost"}
              aria-current={page === current ? "page" : undefined}
              onClick={() => setCurrent(page)}
            >
              {page}
            </Button>
          ))}
        </nav>
        <Frame
          key={`${current}-${run}`}
          as="section"
          fill={fill}
          animate="page"
          className="card screen"
          data-testid="screen"
        >
          <h3>{current}</h3>
          <p className="muted">A short pause, then the frame, then the content.</p>
          <p>Sample content of the {current.toLowerCase()} page.</p>
          <a href="#screen">A link inside</a>
        </Frame>

        <h2>Dialog entrance</h2>
        <Frame
          key={`unroll-${run}`}
          tone="danger"
          fill={fill}
          animate="unroll"
          className="card"
          data-testid="unroll"
        >
          <h3>Unroll</h3>
          <p className="muted">A line grows, then opens up and down like a scroll.</p>
        </Frame>

        <h2>Button</h2>
        <Frame fill={fill} className="card stack" data-testid="buttons">
          <div className="toolbar">
            {BUTTONS.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant}
              </Button>
            ))}
            <Button disabled>disabled</Button>
          </div>
          {(["primary", "outline"] as const).map((variant) => (
            <div key={variant} className="toolbar">
              {TONES.map((tone) => (
                <Button key={tone} variant={variant} tone={tone}>
                  {variant} {tone}
                </Button>
              ))}
            </div>
          ))}
          <div className="toolbar">
            {SIZES.map((size) => (
              <Button key={size} size={size}>
                size {size}
              </Button>
            ))}
            <a href="#buttons" className={buttonClass({ variant: "outline" })}>
              a link
            </a>
          </div>
          <div className="toolbar">
            <Button
              variant="primary"
              loading={saving}
              onClick={() => {
                setSaves(saves + 1);
                setSaving(true);
              }}
            >
              {saving ? "Saving" : "Save"}
            </Button>
            <Button variant="ghost" disabled={!saving} onClick={() => setSaving(false)}>
              Finish saving
            </Button>
            <span className="muted" role="status">
              Saved {saves} times
            </span>
          </div>
          <div className="toolbar">
            {BUTTONS.map((variant) => (
              <IconButton key={variant} variant={variant} label={`Add, ${variant}`}>
                <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" fill="none">
                  <path d="M10 3v14M3 10h14" strokeWidth="2" />
                </svg>
              </IconButton>
            ))}
          </div>
        </Frame>

        <h2>Tabs</h2>
        <Tabs
          label="Period"
          value={period}
          onValueChange={setPeriod}
          items={PERIODS.map((name) => ({
            value: name,
            label: name,
            disabled: name === "Month",
            content: `Content of the ${name.toLowerCase()} tab. Try the arrow keys, Home and End.`,
          }))}
        />

        <DataSections />

        <FormSection />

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
