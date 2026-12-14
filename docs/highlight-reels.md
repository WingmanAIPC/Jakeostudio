# Highlight reels: spec for the project agents

The home page (case-study cards and the JakeOS tour) plays a short highlight reel for
three projects. Until a reel exists, it uses a clip cut from the older showcase video.
Drop the files below into `public/reels/` and the next build picks them up on its own;
no code change needed (`lib/media.ts`, `getStaticProps` in `pages/index.tsx`).

| Project | Files | Size |
| --- | --- | --- |
| Wingman (iOS) | `public/reels/wingman.mp4` + `wingman.webp` | 886 × 1920 (portrait) |
| Biro Sales | `public/reels/biro-labels.mp4` + `biro-labels.webp` | 1440 × 900 (16:10) |
| JGMMA | `public/reels/jgmma.mp4` + `jgmma.webp` | 1440 × 900 (16:10) |

Both files must exist; a video without its poster is ignored.

## What the recording should show

- A real screen recording of the live product, not a motion piece.
- 20 to 40 seconds, looping cleanly (end on the same screen it starts on).
- A slow, visible cursor (or finger taps on iOS): one deliberate action every 2 to 3 seconds,
  so a viewer can follow without being rushed.
- 3 or 4 signature features, for example:
  - **Wingman:** daily check-in → EQ profile insight → a coaching chat that uses it.
  - **Biro Sales:** browse labels → reorder from history → checkout → admin order view.
  - **JGMMA:** website home → member app check-in earning XP → fight card level-up → owner dashboard.
- No real customer names, emails, addresses or payment details on screen. Use demo accounts.
- No sound (the home page plays them muted).

## Encoding

```bash
ffmpeg -i input.mov -vf "scale=1440:900:force_original_aspect_ratio=increase,crop=1440:900,fps=30" \
  -c:v libx264 -preset slow -crf 26 -profile:v high -pix_fmt yuv420p -g 60 -an -movflags +faststart \
  public/reels/biro-labels.mp4
```

(Use `scale=886:1920...crop=886:1920` for Wingman.) Aim for under 4 MB per reel.

Poster = the first frame, so the switch from poster to video doesn't jump:

```bash
ffmpeg -i public/reels/biro-labels.mp4 -frames:v 1 -c:v libwebp -quality 80 public/reels/biro-labels.webp
```

## Optional: chapters

`public/reels/<id>.chapters.json` with `[{ "t": 4.5, "caption": "Reorder from order history" }]`
for Jake to review. It isn't read by the site yet; captions must be facts Jake confirms.
