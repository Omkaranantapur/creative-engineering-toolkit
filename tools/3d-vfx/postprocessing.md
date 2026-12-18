# 13. Postprocessing

> Post-processing effects for Three.js: bloom, depth of field, color grading and more.

| Field | Value |
|---|---|
| Category | 3D & Visual Effects |
| Repository | <https://github.com/pmndrs/postprocessing> |
| Documentation | <https://pmndrs.github.io/postprocessing/public/docs> |
| License | Zlib |
| Verification | Verified exists. |
| Last checked | 2026-12-18 |

## License notes
Permissive (original code based on mrdoob/three.js contributors, MIT).

## Requirements and compatibility
`three` is a peer dependency; the repo page gives no version range, so check package.json peerDependencies.

## Install
```bash
npm install three postprocessing
```

## Basic usage
```js
import { BloomEffect, EffectComposer, EffectPass, RenderPass } from "postprocessing";

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new EffectPass(camera, new BloomEffect()));

requestAnimationFrame(function render() {
  requestAnimationFrame(render);
  composer.render();
});
```

## Notes
For React Three Fiber, check whether the `@react-three/postprocessing` wrapper suits the project (not reviewed here).

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
