# Wordless explainer score

A 600-second piece of calm, bass-heavy downtempo ambience for the wordless-onboarding explainer. It runs at 80 BPM in 3-second bars and follows the cut points in `../sections.json`.

- Source: `score.py`. It is deterministic, with seed 20261204.
- Render: `score.wav`, a 48 kHz, stereo, 24-bit PCM file.
- Spectrogram: `spectrogram.png`. The upper panel shows log frequency with the section boundaries marked. The lower panel shows the 30–80 Hz sub-bass level.

To render it, run this command from this folder (about 2 minutes):

```
uv run --no-project --with numpy --with scipy --with matplotlib python score.py
```

## Originality

The composition and every sound are original and synthesized in code with numpy and scipy. The piece uses no samples, imported audio, AI music generation or outside service. The chords, mallet motifs, lead line, bass lines and drum patterns were all written for this piece. The artists named in the brief (Kiln, Lucine, Leif) shaped the mood only. No melody, progression, rhythm or signature sound is taken from their records.

## Instruments and how each is made

| Layer | Synthesis |
| --- | --- |
| Tape hiss | Band-passed white noise (350 Hz–7 kHz) with slow random breathing |
| Room tone | Low-passed noise (45–260 Hz) |
| Pads | Three detuned naive saws per chord tone with slow raised-cosine envelopes. Repeated chords are held rather than re-struck. The pad is high-passed at 140 Hz and split into a dark version (low-passed at 850 Hz) and a bright version (low-passed at 2.7 kHz). Crossfading between the two produces the filter opening. |
| Sub drone (part of the bed) | A continuous-phase sine on each bar's root with a 0.35 s glide, plus a little 2nd and 3rd harmonic. It sits at 35 % under the bass line and at 75 % in bars without a bass line. |
| Sub bass | A sine with a small pitch settle. An asymmetric tanh-saturated copy, low-passed at 650 Hz, adds 2nd and 3rd harmonics so the bass carries on laptop speakers. Each note starts in phase with the drone, so a shared root reinforces the drone instead of cancelling it. The hint-ladder section adds a sub-octave on D. A kick-triggered duck lowers the bass by up to about 3 dB. |
| Kick | A soft sine sweep from 99 Hz to 47 Hz with a felt noise thump and faint dust, low-passed at 2.4 kHz |
| Rim | Woody 470 Hz and 1130 Hz partials with a short band-passed noise tick, low-passed at 2.8 kHz |
| Brushed hats | Band-passed noise with a swishy 14 ms attack, played in swung 16ths |
| Mallet | Two-operator FM (4:1 ratio, decaying index) with a soft octave partial |
| Plucks | Karplus-Strong strings with a darkened excitation |
| Rhodes-like keys | FM electric piano (1:1 ratio, decaying index, faint tine) |
| Lead | Sine with 2nd and 3rd harmonics, slow attack, delayed vibrato, and dotted-eighth echoes that alternate sides |
| Master | A shared 3.4 s noise-IR reverb (sends high-passed at 220 Hz, so the low end stays dry). The master chain then applies a 30 Hz 4th-order high-pass, a 13.5 kHz low-pass, gentle tanh tape saturation and about ±3 cents of wow and flutter. A BS.1770 loudness normalisation follows. The final look-ahead limiter was not triggered (0 dB of gain reduction). |

The harmony is D minor with a Dorian colour, and every chord carries a 7th or 9th extension. The main 8-bar cycle is Dm9 Dm9 Bbmaj9 Gm9 Fmaj9 Am7 Bbmaj7 C6/9. In the teaching and calm sections, a second cycle runs Bbmaj9 Am7 Gm9 Dm9 Bbmaj9 Fmaj9 Gm9 Asus4. The 8th bar of every phrase, counted from the section start, is a rest in which only the bed sounds: hiss, room tone, pad and sub drone. In the controls section, that rest falls at 207–210 s.

## Sections as heard

| Time (s) | Section | What you hear |
| --- | --- | --- |
| 0–30 | open | Hiss and room tone, then a held Dm9 pad swelling in and moving to Bbmaj9 |
| 30–75 | why | The sub drone and long bass notes enter. A brushed hat fades in from 54 s. |
| 75–126 | budget | The soft kick fades in at 75 s and the rim at 81 s. The bass line is restrained: two notes per bar. |
| 126–186 | first-minute | The main groove, with a fuller bass line. Mallet motif A enters at 132 s. |
| 186–234 | controls | The groove continues with mallet motif B. A bed-only rest falls at 207–210 s. |
| 234–288 | feedback | The mallet leaves first, then the kick, which thins the drums to hat and rim. The bass keeps going and soft plucks enter at 240 s. |
| 288–351 | hint-ladder | The kick returns, then the plucks leave and the mallet returns. This is the deepest bass of the piece, with a sub-octave on D. The pad filter opens slowly. |
| 351–399 | teaching | A half-time feel: kick on 1 and rim on 3, with quarter-note hats. Warm Rhodes chords play over the second progression. |
| 399–450 | story | The full groove plays with a soft dreamy lead with echoes. The Rhodes is lower. |
| 450–501 | calm | Kick, rim and hats leave one after another. Only pads, the sub drone and long bass notes remain, with bed-only rest bars. |
| 501–540 | mac | The minimal beat returns: kick at 501 s, rim at 507 s, hat at 519 s. The drums are drier, with less reverb send. |
| 540–579 | one-system | Every layer plays, entering in staggered order: mallet with a soft octave shadow, plucks, Rhodes and a quiet lead. This is the warm peak. |
| 579–600 | close | The beat and bass fall away layer by layer. The chord and hiss fade to digital silence by 598.5 s. |

## Measured results

The loudness figures come from ffmpeg `ebur128=peak=true` and were confirmed with `loudnorm` in print mode.

- Integrated loudness: **-16.0 LUFS**. Loudness range: 5.1 LU.
- True peak: **-4.4 dBTP**, under the -1.5 dBTP ceiling. Sample peak: 0.6008 (-4.43 dBFS). No samples clip.
- Duration according to ffprobe: **600.000000 s**. The last 1.5 s is exact digital silence.
- Per-section RMS (stereo, dBFS):

| open | why | budget | first-minute | controls | feedback | hint-ladder | teaching | story | calm | mac | one-system | close |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| -28.5 | -18.3 | -16.2 | -15.6 | -15.6 | -15.9 | -15.3 | -16.7 | -15.4 | -18.1 | -16.4 | -15.8 | -19.3 |

- Smoothness from 30 s to 579 s: the median change in RMS from one bar to the next is 0.9 dB. The largest change is 5.9 dB, in the sparse why section. Every rest bar sits at -17.1 to -17.6 dBFS. The loudest 10 ms burst is 7.7 dB above its bar's RMS, so no transient stands far above the bed.
