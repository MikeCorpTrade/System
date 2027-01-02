# System

A small React 19 UI framework with a tactical HUD look. SVG and CSS, no runtime dependency.

> Early development. The API can change until version 1.0, and nothing is published on npm.

## Components

| Lot          | Components                                            | Status    |
| ------------ | ----------------------------------------------------- | --------- |
| 1 Foundation | Tokens, `Frame`                                       | Available |
| 2 Actions    | `Button`, `IconButton`, `Tabs`                        | Available |
| 3 Data       | `Panel`, `List`, `Table`, `Stat`, `Progress`, `Badge` | Available |
| 4 Forms      | `Field`, `Input`, `Select`, `Textarea`                | Available |

The long-term goal is a complete framework, built step by step from real needs.

## See it

[Bun](https://bun.sh) is required.

```bash
bun install --frozen-lockfile
```

```bash
bun run dev
```

Open the address shown in the terminal.

## Install it

Each version is an archive attached to a [GitHub release](https://github.com/MikeCorpTrade/System/releases).
Its address is the exact version:

```bash
bun add https://github.com/MikeCorpTrade/System/releases/download/v0.3.0/mikecorptrade-system-0.3.0.tgz
```

## Use it

```tsx
import { Frame } from "@mikecorptrade/system/frame";
import "@mikecorptrade/system/styles.css";

export function Page() {
  return (
    <Frame variant="corners" tone="reward" animate>
      Content
    </Frame>
  );
}
```

With Tailwind CSS 4, import the styles in a layer so that utilities can override them:

```css
@import "@mikecorptrade/system/styles.css" layer(components);
```

### `Frame`

Decorative border around a key block. It is hidden from assistive technology and never catches clicks.
It adds no padding. A frame lower than about 80 px needs a smaller `--sys-corner`.

| Prop      | Values                                                                                                         | Default   |
| --------- | -------------------------------------------------------------------------------------------------------------- | --------- |
| `variant` | `corners`, `octagon`, `lines`                                                                                  | `corners` |
| `tone`    | `info`, `reward`, `success`, `danger`                                                                          | `info`    |
| `fill`    | Puts the content on a tint of the border colour                                                                | `false`   |
| `animate` | `true` draws the frame once, when it mounts; `page` also fades its content in; `unroll` opens it like a scroll | `false`   |
| `as`      | `div`, `section`, `article`, `aside`                                                                           | `div`     |

To replay the entrance, change the `key` of the frame. For a page change:

```tsx
<Frame key={pathname} fill animate="page">
  <Page />
</Frame>
```

The `corners` frame has a thin outline (`--sys-stroke`) and thicker corners (`--sys-corner-stroke`). The
outline grows from its centre while the corners and the fill appear, in 250 ms (`--sys-base`).

With `page`, the frame waits 600 ms (`--sys-page-pause`), is drawn, then its content fades in for 250 ms.
Set the pause to `0ms` for a faster page. Only child elements fade, not bare text. The content can be used
from the start, even before it is visible.

With `unroll`, made for a dialog, a line grows from the centre, then its two edges move apart and uncover the
content, in 500 ms (`--sys-unroll`). Give the frame a background.

It also accepts `className`, `ref` and native attributes.

### `Button`

A native button that never submits a form unless `type="submit"` is set.

| Prop      | Values                                         | Default   |
| --------- | ---------------------------------------------- | --------- |
| `variant` | `primary`, `outline`, `ghost`, `danger`        | `outline` |
| `size`    | `sm` (32 px), `md` (44 px), `lg` (52 px)       | `md`      |
| `tone`    | Same as `Frame`; `danger` keeps its own colour | `info`    |
| `loading` | Blocks clicks, keeps the label and the focus   | `false`   |

Every button is a thin line around small capitals, without glow; `primary` adds a light tint. Use one `primary` button per screen, for its main action. To give a link the same look:

```tsx
<Link to="/next" className={buttonClass({ variant: "outline" })}>
  Next
</Link>
```

### `IconButton`

A 44 px square button. `label` is required: it is the name read by screen readers. It takes the props of
`Button`, except `size`.

### `Tabs`

One view at a time. The application owns `value`. Arrows, Home and End move to a tab and select it.

```tsx
<Tabs
  label="Period"
  value={period}
  onValueChange={setPeriod}
  items={[
    { value: "day", label: "Day", content: <Day /> },
    { value: "week", label: "Week", content: <Week />, disabled: true },
  ]}
/>
```

Only the selected view is mounted. For a change of address, use links instead.

### `Panel`

An everyday block, with the border of a `corners` frame and shorter corners. Keep `Frame` for the one or two
key blocks of a screen.

| Prop       | Values                                                            | Default |
| ---------- | ----------------------------------------------------------------- | ------- |
| `emphasis` | `none`, `active` (light tint), `muted` (grey border, softer text) | `none`  |
| `tone`     | Same as `Frame`                                                   | `info`  |
| `padding`  | `sm` (12 px), `md` (20 px), `lg` (28 px)                          | `md`    |
| `as`       | Same as `Frame`                                                   | `div`   |

### `Stat` and `Progress`

```tsx
<Stat label="Temperature" value={reading && `${reading} °C`} empty="No reading yet" />
<Progress label="Level 4" value={60} valueText="240 / 400 points" />
```

The application formats the values. A missing value (`null`, `undefined`, `NaN`) shows the `empty` text and
never 0; a real 0 is shown. `Progress` takes a share from 0 to 100 and clamps what is outside. `hideLabel`
hides the text above the bar, but the name is still announced.

### `List`

```tsx
<List aria-label="Maintenance">
  <ListItem title="Clean the sensor" detail="Every morning" value="+20 points" />
  <ListItem title="Empty the gauge" state="done" stateLabel="Done" />
</List>
```

`leading` and `actions` take icons or buttons. `state` is `active`, `done` or `locked`, and always needs its
word in `stateLabel`: colour alone is not enough.

### `Table`

```tsx
<Table
  caption="Weekly readings"
  columns={[
    { key: "day", header: "Day", cell: (r) => r.day },
    { key: "high", header: "High", numeric: true, cell: (r) => `${r.high} °C` },
  ]}
  rows={readings}
  rowKey={(r) => r.day}
  empty="No reading yet."
/>
```

The first column names each row. A table that is too wide scrolls on its own, never the page.

### `Badge`

A short word, such as a status, in a small octagon of one of the four tones.

### `Field`

A label, one control, and its hint and error. They are linked for screen readers, also in server HTML.

```tsx
<Field label="Station name" hint="Shown on every report." error={errors.name}>
  <Input name="name" required />
</Field>
```

| Prop    | Values                                                                                                           |
| ------- | ---------------------------------------------------------------------------------------------------------------- |
| `label` | Required. Shown inside the control, in place of the value while it is empty. Keep it short: it stays on one line |
| `hint`  | Help, shown below the control                                                                                    |
| `error` | Text shown below the control, which also gets `aria-invalid` and a red border                                    |

The label contains the control, so the control can have any `id`. An `aria-describedby` on the control is
added to the hint and the error; its own `aria-invalid`, `aria-label` or `aria-labelledby` wins. Put only one
control in a `Field`.

System checks nothing: the application decides what is an error and writes it. After a refused submit, move
the focus to the first invalid control, so that its error is announced. `required` is announced by screen
readers but not drawn: say it in `label` or `hint`, in the language of the application.

### `Input`, `Select` and `Textarea`

Native elements: they take native attributes, `className` and `ref`, and are sent with their form. They are as
wide as their parent, so set the width there. Outside a `Field`, name them with a `label` or `aria-label`.

- `Input` is a box to type in: text, search, email, address, phone, password, number, date or time. It is not
  for a checkbox, a radio button, a file or a range.
- `Select` takes `option` children and holds one choice: `multiple` and `size` are not accepted.
- `Textarea` can be made taller by the user. `rows` sets its first height.

```tsx
<Select aria-label="Interval" name="interval" defaultValue="hour">
  <option value="hour">Every hour</option>
  <option value="day">Every day</option>
</Select>
```

## Theme

Every colour, size and duration is a `--sys-*` variable, listed at the top of `src/styles.css`. Override
them on `:root` or on any element:

```css
:root {
  --sys-tone-info: oklch(0.85 0.14 205);
  --sys-corner: 24px;
}
```

Three themes are included. Put `data-sys-theme` on `<html>` or on any element:

| `data-sys-theme` | Look                                             |
| ---------------- | ------------------------------------------------ |
| `dark` (default) | Near-black background, white `info`, no glow     |
| `light`          | White background, black `info`, no glow          |
| `neon`           | Blue-black background, cyan `info`, corners glow |

System does not paint the page: use `background: var(--sys-surface)` and `color: var(--sys-text)`. Lines
are `--sys-stroke` thick (1 px), corners `--sys-corner-stroke` (2 px). `--sys-glow` takes a CSS `filter` value, or `none`. `--sys-fill` is the
share of the border colour in a filled frame.

## Guarantees

Each one is covered by tests:

- renders on the server and in React StrictMode;
- works under a Content Security Policy without `unsafe-inline` or `unsafe-eval`;
- shows no animation when the user asks for reduced motion;
- never writes an HTML string.

## Licence

MIT, see `LICENSE`. Some shapes are adapted from [Arwes](https://github.com/arwes/arwes) by Romel Perez
(MIT), see `THIRD_PARTY_NOTICES.md`.
