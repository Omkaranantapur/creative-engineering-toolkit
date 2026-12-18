# 29. OpenCut

> Open-source video editor (web, desktop, mobile), positioned as a CapCut alternative.

| Field | Value |
|---|---|
| Category | Video Editing & Export |
| Repository | <https://github.com/OpenCut-app/OpenCut> |
| Documentation | <https://github.com/OpenCut-app/OpenCut (README)> |
| License | MIT |
| Verification | Verified exists. MATURITY FLAG: README says the project is being rewritten; the previous version `opencut-classic` is what to use today; outside contributions not accepted yet. |
| Last checked | 2026-12-18 |

## License notes
Permissive.

## Requirements and compatibility
proto (moonrepo). Windows may need PowerShell execution-policy changes.

## Install
```bash
Install `proto` (moonrepo), then from the repo root: proto use
```

## Basic usage
```bash
moon run web:dev       # web app at localhost:5173
moon run api:dev       # API at localhost:8787
moon run desktop:dev   # desktop app
```

## Notes
Manual editing tool. Not a programmatic render path.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
