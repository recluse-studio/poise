# Wordless · December 4, 2026

[Watch the original film](wordless-explainer-600s.mp4) · [Sequence plan](sections.json) · [Score](music/README.md) · [Source record](../../evidence/EXPLAINER.json)

This ten-minute film records an earlier stage of Recluse Studio’s small-game work. It includes the Woodland guide characters and presents some then-proposed kit behaviour. Keep it with the historical studies. The [Poise standard](../../UNIFIED_SPEC.md) governs current interfaces. The film and its working materials are excluded from the book and runtime packages.

The original H.264 and AAC master is 1920 × 1080 at 30 frames per second. It contains 18,000 video frames. The migration preserved the original cut, including the replacement at 459–461 seconds. The Dimloom recording predates the background speed correction. The [publication receipt](youtube/verify-public.json) belongs to that film. It makes no statement about this repository’s visibility.

## Inspect or reconstruct the study

From this directory, `python3 restore.py` checks the original movie, the 38 referenced drawings, clip list, manifest and 8,681 PNG frames in 30 lossless archives. To work with the source, name a new directory. The optional step unpacks about 391 MB.

```sh
python3 restore.py ./study-copy
python3 -m http.server 8731 --bind 127.0.0.1 --directory ./study-copy
```

Open [the local study](http://127.0.0.1:8731/film/index.html). Space pauses. The arrows move five seconds. Stop the local server when finished. For frame capture the historical renderer accepts the same URL with `?capture`. It uses Chrome and FFmpeg. The master already carries the original score. The [music source](music/score.py) can recreate a separate waveform in the music directory.

The film source uses copies of the 38 original Woodland drawings, the original studio footage and the score written for the study. Its working copy needs no access to any other repository. No new upload is part of this edition.
