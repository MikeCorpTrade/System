# System

A small React 19 UI framework with a tactical HUD look. SVG and CSS, no runtime dependency.

> Early development. The API can change until version 1.0, and nothing is published on npm.

## Components

| Lot          | Components                                            | Status    |
| ------------ | ----------------------------------------------------- | --------- |
| 1 Foundation | Tokens, `Frame`                                       | Available |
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
import { Frame } from "@mikecorptrade/system/frame";
import "@mikecorptrade/system/styles.css";

export function Page() {
  return (
    <Frame variant="corners" tone="arcane" animate>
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

| Prop      | Values                                                                        | Default   |
| --------- | ----------------------------------------------------------------------------- | --------- |
| `variant` | `corners`, `octagon`, `lines`                                                 | `corners` |
| `tone`    | `info`, `arcane`, `reward`, `success`, `danger`                               | `info`    |
| `fill`    | Puts the content on a tint of the border colour                               | `false`   |
| `animate` | `true` draws the frame once, when it mounts; `page` also fades its content in | `false`   |
| `as`      | `div`, `section`, `article`, `aside`                                          | `div`     |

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

It also accepts `className`, `ref` and native attributes.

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
