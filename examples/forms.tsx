import { useState, type FormEvent } from "react";
import { Button, Field, Input, Panel, Select, Textarea } from "../src/index.ts";

// Invented data: the settings of a small weather station.
const LONG = "REFERENCE-WITHOUT-ANY-SPACE-".repeat(6);

/** Demonstration of lot 4. */
export function FormSection() {
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState<[string, string][]>([]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = [...new FormData(form)].map(([key, value]): [string, string] => [
      key,
      String(value),
    ]);
    const named = values.some(([key, value]) => key === "name" && value.trim());
    setError(named ? undefined : "Enter a name for the station.");
    setSent(named ? values : []);
    // The focus moves to the field to correct, so its error is announced.
    if (!named) form.querySelector<HTMLElement>("[name=name]")?.focus();
  };

  return (
    <div data-testid="forms">
      <h2>Forms</h2>
      <div className="stack">
        <Input type="search" aria-label="Search stations" placeholder="Search, without a Field" />
        <Panel>
          <form className="form" noValidate onSubmit={submit}>
            <div className="grid">
              <Field label="Station name" hint="Shown on every report." error={error}>
                <Input name="name" required autoComplete="off" placeholder="North ridge" />
              </Field>
              <Field label="Contact email">
                <Input name="email" type="email" autoComplete="email" />
              </Field>
              <Field label="Interval" hint="Time between two readings.">
                <Select name="interval" defaultValue="Every hour">
                  <option>Every ten minutes</option>
                  <option>Every hour</option>
                  <option>Every day at noon, and once more at midnight when it is windy</option>
                </Select>
              </Field>
              <Field label="First reading">
                <Input name="first" type="date" defaultValue="2030-01-15" />
              </Field>
              <Field label="Serial number" hint="Set by the station.">
                <Input name="serial" disabled defaultValue="0012" />
              </Field>
              <Field label="Region" hint="Not open yet.">
                <Select name="region" disabled>
                  <option>North</option>
                </Select>
              </Field>
            </div>
            <Field label="Reference">
              <Input name="reference" defaultValue={LONG} />
            </Field>
            <Field label="Notes">
              <Textarea name="notes" rows={3} />
            </Field>
            <div className="toolbar">
              <Button type="submit" variant="primary">
                Send
              </Button>
            </div>
          </form>
        </Panel>
        <div role="status" className="sent">
          {sent.length > 0 && <h3>Sent</h3>}
          {sent.map(([key, value]) => (
            <p key={key}>
              {key}: {value || "(empty)"}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
