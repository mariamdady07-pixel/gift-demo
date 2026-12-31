# backup-2026-12-31

A complete copy of the /wine/ gift site as it was on 31 December 2026, kept so the live
site can always be put back exactly as it is.

## What is in here

- `wine/index.html` - the whole page (HTML, CSS and JS in one file)
- `functions/_middleware.js` - the password gate, the lock page and the routes
- `_headers` - response headers
- `assets/` - every file the page uses: the 11 photos, her voice recording
  (`voice-love-you-v2.mp3`), the three songs, the fonts, the envelope, seal, desk,
  torn-paper and link-preview images

The character images are inlined in the HTML, so they are inside `wine/index.html`.

## How to restore

1. Copy `wine/index.html` to `wine/index.html` in the repo.
2. Copy `functions/_middleware.js` and `_headers` back to the repo root.
3. Copy everything in `assets/` back into `assets/`.
4. Commit. Cloudflare Pages rebuilds in about a minute.

Nothing here is served on purpose: the gate locks every path except the preview image
and the fonts, so this folder is not readable without the password.
