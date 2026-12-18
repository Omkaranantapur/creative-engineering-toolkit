# 30. FFmpeg

> Encoding, transcoding, muxing and filtering for final MP4 export and media preparation.

| Field | Value |
|---|---|
| Category | Video Editing & Export |
| Repository | <https://github.com/FFmpeg/FFmpeg> |
| Documentation | <https://ffmpeg.org/documentation.html> |
| License | LGPL-2.1+ mostly; some optional parts GPL |
| Verification | Verified exists (mirror of git.ffmpeg.org/ffmpeg.git). |
| Last checked | 2026-12-18 |

## License notes
Which build you use (e.g. with libx264) determines whether GPL applies. Check the build configuration before redistributing binaries.

## Requirements and compatibility
System install. Flags above are standard FFmpeg usage; the repo page itself shows no command examples. Verify with `ffmpeg -h` and the official docs.

## Install
```bash
Obtain binaries or packages from https://ffmpeg.org (the GitHub repo is a read-only mirror; GitHub pull requests are ignored).
```

## Basic usage
```bash
ffmpeg -i input.mp4 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart output.mp4
```

## Notes
`libx264` availability depends on the build.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
