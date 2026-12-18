# 7. Lottie (lottie-web)

> Plays After Effects animations exported as JSON (Bodymovin) on the web via SVG, canvas, or HTML renderers.

| Field | Value |
|---|---|
| Category | Video, Animation & Motion |
| Repository | <https://github.com/airbnb/lottie-web> |
| Documentation | <https://airbnb.io/lottie/> |
| License | MIT |
| Verification | Verified exists. |
| Last checked | 2026-12-18 |

## License notes
Permissive.

## Requirements and compatibility
Browser. Not otherwise stated.

## Install
```bash
npm install lottie-web
```

## Basic usage
```js
import lottie from 'lottie-web';

lottie.loadAnimation({
  container: document.getElementById('anim'),
  renderer: 'svg',   // 'svg' | 'canvas' | 'html'
  loop: true,
  autoplay: true,
  path: 'data.json'
});
```

## Notes
Page does not state maintenance status (792 open issues at check time). Consider `lottie-web` alternatives only if a project needs features it lacks; do not substitute silently.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
