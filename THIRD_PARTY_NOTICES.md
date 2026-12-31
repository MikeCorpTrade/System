# Third-party notices

System has no runtime dependency. This file lists the source code adapted from other projects.

## Arwes

- Project: https://github.com/arwes/arwes
- Versions read: `@arwes/frames` 1.0.0-next.25020502 and `arwes` 1.0.0-alpha.5 (npm)
- Licence: MIT

Only shapes are adapted. They are redrawn in SVG and CSS; no Arwes engine code is included and Arwes is
not a dependency.

| File here                         | Arwes source                     | What is adapted                                                    |
| --------------------------------- | -------------------------------- | ------------------------------------------------------------------ |
| `src/frame.tsx`, `src/styles.css` | `createFrameCornersSettings`     | Four L-shaped corner lines, drawn on entrance                      |
| `src/frame.tsx`, `src/styles.css` | `createFrameOctagonSettings`     | Outline with four cut corners                                      |
| `src/frame.tsx`, `src/styles.css` | `createFrameLinesSettings`       | Top and bottom lines with short marks at their ends                |
| `src/frame.tsx`, `src/styles.css` | `Frame` of `arwes` 1.0.0-alpha.5 | Thin outline with thicker corners, tint, entrance order and timing |

Left out on purpose: `formatFrameDimension` (uses `eval`), `renderFrameElements` and
`animateTextSequence` (write `innerHTML`), and the animator (does not survive a StrictMode remount).

```text
The MIT License (MIT)

Copyright (c) 2014 - 2024 Romel Perez (romelperez.dev)
Copyright (c) 2015 - 2018 Romel Pérez (romelperez.com)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
