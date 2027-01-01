# Changelog

Versions follow [Semantic Versioning](https://semver.org). Before 1.0, a minor version can change the API.

## Unreleased

- Design tokens as `--sys-*` CSS variables, with the `dark`, `light` and `neon` themes and four tones: `info`,
  `reward`, `success` and `danger`.
- `Frame` with the `corners`, `octagon` and `lines` shapes: 1 px lines, with 2 px corners for
  `corners`.
- `Frame` accepts `fill`, and `animate="page"` for a page change.
- `Button`, `IconButton` and `buttonClass`, which gives a link the look of a button.
- `Tabs`, with keyboard navigation.
- `Panel`, `List`, `ListItem`, `Table`, `Stat`, `Progress` and `Badge`. A missing value is never shown as 0.
