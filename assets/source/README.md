# Source photography

Place original, full-resolution photographs here. They are the input to
`npm run images:profile`, which writes web-optimized crops to
`public/images/profile/` and updates `src/lib/profile-manifest.json`.

Expected file for the current profile photo:

```
assets/source/IMG_6791.JPG
```

Then:

```bash
npm run images:profile
```

The generator performs geometric operations only — extract a region, downscale,
re-encode to WebP and AVIF. It does not retouch, warp, relight, replace the
background, or apply generative fill, so the subject and background in the
output are exactly those of the source frame.

If the framing of a new source differs from a centered, full-length standing
portrait, override the crop anchors rather than editing the photo:

```bash
# subject centred at 48% of width, head top at 6% of height,
# 4:5 crop covering 65% of the source height
npm run images:profile -- assets/source/IMG_6791.JPG \
  --center-x=0.48 --head-top=0.06 --portrait-coverage=0.65
```

Originals are committed so the crops stay reproducible. Keep them reasonably
sized; if a source is very large, downscale it once before committing.
