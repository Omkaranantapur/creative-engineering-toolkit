# 11. React Three Fiber

> React renderer for Three.js: build 3D scenes declaratively with components.

| Field | Value |
|---|---|
| Category | 3D & Visual Effects |
| Repository | <https://github.com/pmndrs/react-three-fiber> |
| Documentation | <https://docs.pmnd.rs/react-three-fiber> |
| License | MIT |
| Verification | Verified exists (pmndrs). |
| Last checked | 2026-12-18 |

## License notes
Permissive.

## Requirements and compatibility
Version must match React's major: `@react-three/fiber@8` with React 18; `@react-three/fiber@9` with React 19.

## Install
```bash
npm install three @types/three @react-three/fiber
```

## Basic usage
```jsx
import { Canvas } from '@react-three/fiber'

export default function App() {
  return (
    <Canvas>
      <ambientLight intensity={0.5} />
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="orange" />
      </mesh>
    </Canvas>
  )
}
```

## Notes
Example is a sketch consistent with the README description, not copied from it.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
