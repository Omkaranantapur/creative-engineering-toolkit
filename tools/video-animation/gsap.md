# 3. GSAP

> Framework-agnostic JavaScript animation: timelines, tweens, ScrollTrigger, SplitText, Flip, MorphSVG.

| Field | Value |
|---|---|
| Category | Video, Animation & Motion |
| Repository | <https://github.com/greensock/GSAP> |
| Documentation | <https://gsap.com/docs/> |
| License | GreenSock standard "no charge" license (not OSI open source) |
| Verification | Verified exists (greensock org). |
| Last checked | 2026-12-18 |

## License notes
README states GSAP and its former bonus plugins are free, including commercial use, under gsap.com/standard-license. Read that license for restrictions before shipping.

## Requirements and compatibility
None stated for browsers. README CDN example references gsap@3.15.

## Install
```bash
npm install gsap
```

## Basic usage
```js
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
```

## Notes
Tween/timeline calls such as `gsap.to()` and `gsap.timeline()` are core GSAP API; see docs for details.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
