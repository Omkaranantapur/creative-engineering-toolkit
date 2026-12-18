# 14. ShaderGradient

> Animated 3D gradient backgrounds for React (and Vue/Nuxt).

| Field | Value |
|---|---|
| Category | 3D & Visual Effects |
| Repository | <https://github.com/ruucm/shadergradient> |
| Documentation | <https://github.com/ruucm/shadergradient (README)> |
| License | MIT |
| Verification | Verified exists. |
| Last checked | 2026-12-18 |

## License notes
Permissive.

## Requirements and compatibility
React ^18 or ^19 (^19 for Next 15 App Router); @react-three/fiber ^9 for Next 15 App Router; three >= 0.158.0.

## Install
```bash
npm i @shadergradient/react @react-three/fiber three three-stdlib camera-controls
npm i -D @types/three
```

## Basic usage
```jsx
import { ShaderGradientCanvas, ShaderGradient } from '@shadergradient/react'

function App() {
  return (
    <ShaderGradientCanvas style={{ position: 'absolute', inset: 0 }} pixelDensity={1.5} fov={45}>
      <ShaderGradient cDistance={32} cPolarAngle={125} />
    </ShaderGradientCanvas>
  )
}
```

## Notes
v2 ships only the `ShaderGradient` renderer; UI pieces are in `@shadergradient/ui`.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
