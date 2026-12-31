# Contributing

## Rules

1. **No HTML string and no dynamic code**: no `innerHTML`, `dangerouslySetInnerHTML`, `eval` or
   `new Function`. ESLint enforces it.
2. **No `style` attribute**, so that components work under a strict CSP.
3. **No runtime dependency.** Development dependencies are pinned and need the owner's approval.
4. **Motion is CSS only.** The default style is the final state, an entrance plays once and lasts 500 ms
   at most, and nothing moves under `prefers-reduced-motion: reduce`.
5. **Same props everywhere**: `variant`, `size`, `tone`, `className`, `ref` and native attributes.
6. **Adapted code is credited** in the file header and in `THIRD_PARTY_NOTICES.md`.
7. **This repository is meant to be public**: no secret, no personal data, no code from a private project.
   No sound, font or image without verified rights.

## Checks

```bash
bun run typecheck && bun run lint && bun run format:check && bun run test && bun run build
```

```bash
bun run test:e2e
```

## Release

Set the version in `package.json` and move the changelog entries under it. After the owner's approval,
push the tag `v<version>`: the release workflow checks it and attaches the package archive to a GitHub release.
