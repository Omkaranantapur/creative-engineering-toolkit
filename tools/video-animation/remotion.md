# 1. Remotion

> Programmatic video with React: compositions, frame-based animation, rendering to MP4.

| Field | Value |
|---|---|
| Category | Video, Animation & Motion |
| Repository | <https://github.com/remotion-dev/remotion> |
| Documentation | <https://www.remotion.dev/docs> |
| License | Remotion License (custom) |
| Verification | Verified exists (official, remotion-dev org). |
| Last checked | 2026-12-18 |

## License notes
DEFAULT POLICY: use HyperFrames for work/employer projects; use Remotion for personal projects. Free for individuals, for-profit organizations with up to 3 employees, non-profits, and evaluation. Larger for-profit organizations need a paid Company License (pricing: remotion.pro). Read LICENSE.md before any commercial client work.

## Requirements and compatibility
Node.js (version not stated on the repo page; check the docs). Rendering uses a headless browser and FFmpeg that Remotion manages.

## Install
```bash
npx create-video@latest
```

## Basic usage
```bash
Scaffold with the command above, then use `npx remotion studio` to preview and `npx remotion render` to export. See the template in `templates/remotion-starter/`.
```

## Notes
CLI subcommands `studio` and `render` are not stated on the repo page; they are standard Remotion docs commands, confirm with `npx remotion --help` in a project.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
