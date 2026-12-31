# System

A small React 19 UI framework with a tactical HUD look. SVG and CSS, no runtime dependency.

> Early development. The API can change until version 1.0, and nothing is published on npm.

## Components

| Lot          | Components                                            | Status    |
| ------------ | ----------------------------------------------------- | --------- |
| 1 Foundation | Tokens, `Frame`, `Background`                         | Available |
| 2 Actions    | `Button`, `IconButton`, `Tabs`                        | Planned   |
| 3 Data       | `Panel`, `List`, `Table`, `Stat`, `Progress`, `Badge` | Planned   |
| 4 Forms      | `Field`, `Input`, `Select`, `Textarea`                | Planned   |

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

## Use it

```tsx
import { Background } from "@mikecorptrade/system/background";
import { Frame } from "@mikecorptrade/system/frame";
import "@mikecorptrade/system/styles.css";

export function Page() {
  return (
    <Background variant="grid">
      <Frame variant="corners" tone="arcane" animate>
        Content
      </Frame>
    </Background>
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

| Prop      | Values                                          | Default   |
| --------- | ----------------------------------------------- | --------- |
| `variant` | `corners`, `octagon`, `lines`                   | `corners` |
| `tone`    | `info`, `arcane`, `reward`, `success`, `danger` | `info`    |
| `animate` | Draws the border once, when the frame mounts    | `false`   |
| `as`      | `div`, `section`, `article`, `aside`            | `div`     |

To replay the entrance, change the `key` of the frame.

### `Background`

Static pattern behind a page or a section.

| Prop      | Values                  | Default |
| --------- | ----------------------- | ------- |
| `variant` | `grid`, `lines`, `none` | `grid`  |

Both components also accept `className`, `ref` and native attributes.

## Theme

Every colour, size and duration is a `--sys-*` variable, listed at the top of `src/styles.css`. Override
them on `:root` or on any element:

```css
:root {
  --sys-tone-info: oklch(0.85 0.14 205);
  --sys-corner: 24px;
}
```

Colours are dark by default. Put `data-sys-theme="light"` or `data-sys-theme="dark"` on any element to switch
that part of the page.

## Guarantees

Each one is covered by tests:

- renders on the server and in React StrictMode;
- works under a Content Security Policy without `unsafe-inline` or `unsafe-eval`;
- shows no animation when the user asks for reduced motion;
- never writes an HTML string.

## Licence

MIT, see `LICENSE`. Some shapes are adapted from [Arwes](https://github.com/arwes/arwes) by Romel Perez
(MIT), see `THIRD_PARTY_NOTICES.md`.
