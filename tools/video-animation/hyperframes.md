# 2. HyperFrames

> Turns HTML/CSS/JS compositions (with GSAP, Lottie, Three.js, CSS, WAAPI adapters) into deterministic MP4s. No React or build step.

| Field | Value |
|---|---|
| Category | Video, Animation & Motion |
| Repository | <https://github.com/heygen-com/hyperframes> |
| Documentation | <https://hyperframes.heygen.com/introduction> |
| License | Apache-2.0 |
| Verification | Verified exists (heygen-com org). |
| Last checked | 2026-12-18 |

## License notes
Permissive.

## Requirements and compatibility
Node.js 22.19+ and FFmpeg.

## Install
```bash
npx hyperframes init my-video
```

## Basic usage
```bash
cd my-video
npx hyperframes preview   # live preview
npx hyperframes render    # render to MP4
```

## Notes
Compositions are HTML files using data attributes (`data-composition-id`, `data-start`, `data-duration`, `data-track-index`, `data-width`, `data-height`). Timelines register on `window.__timelines`. Ships agent skills: `npx skills add heygen-com/hyperframes`; Claude Code plugin: `claude plugin marketplace add heygen-com/hyperframes` then `claude plugin install hyperframes@hyperframes`.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
