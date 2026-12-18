# 9. Manim (Community Edition)

> Python engine for mathematical and educational explainer animations.

| Field | Value |
|---|---|
| Category | Video, Animation & Motion |
| Repository | <https://github.com/ManimCommunity/manim> |
| Documentation | <https://docs.manim.community/> |
| License | MIT (dual copyright: 3blue1brown LLC and Manim Community Developers) |
| Verification | Verified exists (ManimCommunity org; fork of 3b1b/manim). |
| Last checked | 2026-12-18 |

## License notes
Permissive.

## Requirements and compatibility
Python plus system dependencies listed in the docs installation guide (not itemised on the repo page).

## Install
```bash
See https://docs.manim.community/ (installation guide). The repo page gives no pip command.
```

## Basic usage
```python
from manim import *

class SquareToCircle(Scene):
    def construct(self):
        circle = Circle()
        square = Square()
        square.flip(RIGHT)
        square.rotate(-3 * TAU / 8)
        circle.set_fill(PINK, opacity=0.5)
        self.play(Create(square))
        self.play(Transform(square, circle))
        self.play(FadeOut(square))

# Render: manim -p -ql example.py SquareToCircle
```

## Notes
`-ql` = low quality for fast previews; `-p` previews on completion.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
