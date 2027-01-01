import {
  Badge,
  Button,
  Frame,
  IconButton,
  List,
  ListItem,
  Panel,
  Progress,
  Stat,
  Table,
  type TableColumn,
  type Tone,
} from "../src/index.ts";

// Invented data: a small weather station.
const TONES: Tone[] = ["info", "reward", "success", "danger"];

interface Reading {
  day: string;
  high: number;
  low: number;
  rain: number | null;
  wind: number;
}
const READINGS: Reading[] = [
  { day: "Monday", high: 12, low: 3, rain: 0, wind: 18 },
  { day: "Tuesday", high: 4, low: -6, rain: 11, wind: 42 },
  { day: "Wednesday", high: 7, low: -1, rain: null, wind: 9 },
];
const COLUMNS: TableColumn<Reading>[] = [
  { key: "day", header: "Day", cell: (r) => r.day },
  { key: "high", header: "High", numeric: true, cell: (r) => `${r.high} °C` },
  { key: "low", header: "Low", numeric: true, cell: (r) => `${r.low} °C` },
  {
    key: "rain",
    header: "Rainfall",
    numeric: true,
    cell: (r) => (r.rain === null ? "Not measured" : `${r.rain} mm`),
  },
  { key: "wind", header: "Wind speed", numeric: true, cell: (r) => `${r.wind} km/h` },
];

const Icon = ({ d }: { d: string }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" fill="none">
    <path d={d} strokeWidth="1.5" />
  </svg>
);
const CHECK = "M3 9.5 7 13.5 15 4.5";
const DOTS = "M3 9h2M8 9h2M13 9h2";
const LOCK = "M4 8h10v7H4zM6 8V5a3 3 0 0 1 6 0v3";

function Tasks() {
  return (
    <List aria-label="Maintenance">
      <ListItem
        leading={
          <IconButton label="Complete: clean the sensor">
            <Icon d={CHECK} />
          </IconButton>
        }
        title="Clean the sensor"
        detail="Every morning"
        value="+20 points"
        actions={
          <IconButton variant="ghost" label="More about: clean the sensor">
            <Icon d={DOTS} />
          </IconButton>
        }
      />
      <ListItem
        state="active"
        stateLabel="In progress"
        title="Calibrate the barometer, then compare its readings with the reference station"
        detail="This week"
        value="+50 points"
      />
      <ListItem
        state="done"
        stateLabel="Done"
        leading={<Icon d={CHECK} />}
        title="Empty the rain gauge"
        detail="Every morning"
        value="+10 points"
      />
      <ListItem
        state="locked"
        stateLabel="Locked until level 5"
        leading={<Icon d={LOCK} />}
        title="Install the second mast"
      />
    </List>
  );
}

/** Demonstration of lot 3. */
export function DataSections() {
  return (
    <div data-testid="data">
      <h2>Example screen</h2>
      <div className="stack">
        <Frame fill className="card stack" data-testid="example">
          <div className="toolbar">
            <h3>Station 12</h3>
            <Badge tone="success">Online</Badge>
          </div>
          <Progress label="Level 4" value={60} valueText="240 / 400 points" />
        </Frame>
        <div className="grid">
          <Panel>
            <Stat label="Temperature" value="12 °C" note="Measured at noon" />
          </Panel>
          <Panel>
            <Stat label="Overnight low" value="-6 °C" tone="danger" note="Below freezing" />
          </Panel>
          <Panel>
            <Stat label="Visitors" value={null} empty="No visitor data yet" />
          </Panel>
        </div>
        <Tasks />
      </div>

      <h2>Panel</h2>
      <div className="grid">
        <Panel>
          <h3>Default</h3>
          <p>A thin outline with marked corners.</p>
        </Panel>
        {TONES.map((tone) => (
          <Panel key={tone} emphasis="active" tone={tone} data-testid={`panel-${tone}`}>
            <h3>Active, {tone}</h3>
            <p className="muted">The same border on a light tint.</p>
          </Panel>
        ))}
        <Panel emphasis="muted" data-testid="panel-muted">
          <h3>Muted</h3>
          <p>For what is not available yet.</p>
        </Panel>
      </div>

      <h2>Stat</h2>
      <div className="grid">
        <Stat label="Zero is a value" value={0} note="Shown as 0" />
        <Stat label="Negative" value={-1250} tone="danger" />
        <Stat label="Missing" value={null} />
        <Stat label="Long value" value="1 234 567 890 123 456 789" />
        <Stat label="Experience" value="1 240 XP" tone="reward" />
      </div>

      <h2>Progress</h2>
      <div className="stack">
        <Progress label="Nothing done" value={0} valueText="0 / 10" />
        <Progress label="Very small" value={0.6} valueText="0.6 %" />
        <Progress label="Partial" value={37.5} valueText="3 / 8" />
        <Progress label="Complete" value={100} valueText="10 / 10" tone="success" size="sm" />
        <Progress label="Missing" value={null} empty="No data yet" />
        <Progress label="Late" value={80} valueText="8 / 10" tone="danger" />
      </div>

      <h2>Badge</h2>
      <div className="toolbar" data-testid="badges">
        {TONES.map((tone) => (
          <Badge key={tone} tone={tone}>
            {tone}
          </Badge>
        ))}
      </div>

      <h2>Table</h2>
      <div className="stack">
        <Table
          caption="Weekly readings"
          columns={COLUMNS}
          rows={READINGS}
          rowKey={(r) => r.day}
          empty="No reading yet."
        />
        <Table
          caption="Alerts"
          columns={COLUMNS}
          rows={[]}
          rowKey={(r) => r.day}
          empty="No alert recorded."
        />
        <div>
          <Button size="sm">Export</Button>
        </div>
      </div>
    </div>
  );
}
