# Changelog

Versions follow [Semantic Versioning](https://semver.org). Before 1.0, a minor version can change the API.

## 0.3.0 - 2027-01-02

- `Frame` accepts `animate="unroll"`: the frame opens up and down like a scroll, for a dialog.
- `Field` shows its label inside the control, in place of the value while it is empty.
- `Input`, `Select` and `Textarea` only have a bottom line. They are 56 px high in a `Field`,
  and the line gets thicker on focus, in place of the ring.

## 0.2.0 - 2027-01-01

- `Field`, `Input`, `Select` and `Textarea`: native controls with the same look. `Field` links the label,
  the hint and the error to its control. They sit between the two lines of a `lines` frame.

## 0.1.0 - 2027-01-01

- Design tokens as `--sys-*` CSS variables, with the `dark`, `light` and `neon` themes and four tones: `info`,
  `reward`, `success` and `danger`.
- `Frame` with the `corners`, `octagon` and `lines` shapes: 1 px lines, with 2 px corners for
  `corners`.
- `Frame` accepts `fill`, and `animate="page"` for a page change.
- `Button`, `IconButton` and `buttonClass`, which gives a link the look of a button.
- `Tabs`, with keyboard navigation.
- `Panel`, `List`, `ListItem`, `Table`, `Stat`, `Progress` and `Badge`. A missing value is never shown as 0.
  `Panel` has the border of a `corners` frame, and the rows of `Table` the lines of a `lines` frame.
  `Badge` is a small octagon.
