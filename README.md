# Status Line Builder

**[yh-seo.github.io/statusline-builder](https://yh-seo.github.io/statusline-builder/)**

A browser tool for building a `statusline.sh` for [Claude Code](https://docs.claude.com/en/docs/claude-code/statusline). Pick segments, style them, watch the result render against a realistic payload, then copy the script.

Everything runs client-side — no payload, config or script leaves the browser.

## Why

Claude Code pipes a JSON blob into your status line command on every update and expects styled text on stdout. Writing that by hand means learning the payload schema, remembering which fields are optional, and reloading Claude Code to see whether the colours look right.

This builder handles all three:

- **The full payload.** Every documented field is available as a segment — model, cwd, git, context window usage, rate limits and their reset times, cost, PR state, worktree, effort, vim mode.
- **Optional fields are visible.** Four sample payloads (mid-session, fresh session, worktree + agent, no git) show which segments quietly disappear when a field is absent, so you find out here rather than in your terminal.
- **The preview is the output.** Colours are emitted as 24-bit ANSI, so what the browser draws is what the terminal draws.

Each segment takes an icon, a suffix, colours, and per-kind formatting. A `Line break` segment splits the status line into rows, each with its own separators.

## Sharing

The config lives in the URL as `?c=…`, updated as you edit, so copying the address bar shares exactly what you see. It is stored as a diff against the defaults rather than in full — a five-segment config is about 210 characters of URL instead of 1,400, which keeps links pasteable in chat.

## Generated script

The output is a plain `bash` script with no runtime dependencies beyond a JSON parser:

- **Parsing** — one `jq` invocation that emits shell assignments, with a `python3` fallback when `jq` is missing.
- **Git** — optional 3-second cache keyed by `session_id`, as the docs recommend for large repos.
- **Compatibility** — targets bash 3.2, so it runs on a stock macOS `/bin/bash`.

Verified against every preset x every sample payload x all three parser modes.

## Development

```bash
pnpm install
pnpm dev      # http://localhost:5173
pnpm build
pnpm preview
```

Pushing to `main` builds and publishes to GitHub Pages via `.github/workflows/deploy.yml`. The Vite `base` is `./`, so the bundle works from the `/statusline-builder/` subpath as well as from a domain root.

## Layout

```
src/lib/types.ts      the status line payload schema
src/lib/segments.ts   segment catalogue - bash generation and preview rendering, side by side
src/lib/generate.ts   assembles statusline.sh and the settings.json snippet
src/lib/render.ts     preview renderer, mirrors the generated script
src/lib/presets.ts    starting points and share-link encoding
src/lib/sample.ts     the four sample payloads
```

Each segment declares its jq path, its bash expression and its preview value in one place, so the browser preview and the generated script cannot drift apart.
