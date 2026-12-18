# 26. Cap

> Open-source screen recorder (Loom alternative): instant and studio modes, local editing, share links.

| Field | Value |
|---|---|
| Category | Design Import & Screen Capture |
| Repository | <https://github.com/CapSoftware/Cap> |
| Documentation | <https://cap.so> |
| License | Mixed: AGPL-3.0 (most of repo); MIT for `cap-camera*` and `scap-*` crates; third-party components keep their licenses |
| Verification | Verified exists. |
| Last checked | 2026-12-18 |

## License notes
AGPL applies to the app. Use it as a tool; do not embed its code in closed-source products.

## Requirements and compatibility
Desktop OS. Self-hosting needs Docker; set CAP_URL and S3_PUBLIC_URL and replace default secrets for production.

## Install
```bash
Download from https://cap.so/download (macOS, Windows, Linux). Self-host: git clone, then docker compose up -d (web at localhost:3000).
```

## Basic usage
```bash
Desktop app. Pick Instant Mode or Studio Mode and record.
```

## Notes
Interactive desktop tool, not scriptable by an agent. Recordings can feed Remotion/FFmpeg workflows.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
