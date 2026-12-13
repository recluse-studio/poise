# Baseline addendum H: procedural soundtrack, calm sound effects, living light

2 December 2026. Drew: "that kind of stuff brings life and atmosphere to a game, along with beatmaster cylinder esque procedural soundtracks and calm sound effects and lighting effects."

The named reference, "beatmaster cylinder", could not be identified, so this addendum follows the established practice of calm generative game music: Brian Eno's systems of looping phrases of unequal length, Proteus's music generated from what the player is near, and No Man's Sky's layered generative score. When Drew names the reference precisely, H1 is revised to match it.

## H1. The procedural soundtrack

- **Voices are synthesised in code.** No samples or downloaded sounds. Each app has a small orchestra of 4–6 voices, rendered offline by a Python tool into short notes at several pitches and kept in the project as audio files:
  - a soft pad;
  - a bell or glass voice;
  - a plucked string or kalimba-like voice;
  - a low drone;
  - a breathy flute or bowed tone;
  - a soft noise bed (wind, room or tape).
- **A runtime sequencer composes the music.** It is a Godot node that plays the notes as several phrase loops of unequal length (for example 7, 11 and 13 beats), so the layers recombine and never repeat exactly. The loops share one scale and key per app and per scene. Each phrase is chosen from a weighted set of motifs, with occasional variation, rests and changes of register. The tempo is slow, between 52 and 72 beats per minute, and some voices play off the grid.
- **Reverb and space:** a long, soft room or hall reverb and a gentle low-pass filter, both applied with Godot's audio bus effects.
- **Play shapes the music:**
  - **Scenes:** each scene has its own mode or key centre and its own mix of voices. Scene changes cross-fade over bars, never cut.
  - **Progress:** a solved step adds a voice or brightens the register for a while.
  - **Struggle:** while the player is stuck the music thins, never grows tense.
  - **Cut scenes:** each has a short through-composed phrase built from the same voices.
- **Quiet by default.** Music sits well under the effects. It can be switched off, but effects and ambience can stay on.

## H2. Calm sound effects

- **Every action has a sound** (baseline C1), made from the same orchestra or a gentle foley synthesis: wood knocks, glass taps, cloth rustles, water drops, stone settling.
- **Effects are tuned to the current key** and quantised loosely to the music's pulse, so playing adds notes to the music rather than interrupting it.
- **Wrong attempts sound soft and a little comic:** a muted thunk, a low two-note fall. Never a buzzer.
- **Success:** a short rising phrase on the bell voice. Larger milestones get a fuller phrase.
- **Ambience:** each scene has a looping bed that matches its atmosphere cast: wind in trees, water lapping, a lamp's hum, moths, a distant bird, rain. Ambience is spatialised by where its source sits on screen.
- **Respect the device:** silence follows the ringer switch on iPhone as the platform expects, and audio ducks for other apps.

## H3. Living light

- **Lights breathe.** Lamps, candles, stoves and windows flicker gently by stepping their light-pool bands, as in G1, a band at a time, never with smooth fades.
- **Moonlight and daylight drift slowly:** cloud shadows pass, and the key light dims and returns over tens of seconds.
- **Events light the scene.** A solved step can light its surroundings: a lens glows, a lamp warms the bench, a dragon's sludge gleams. That light rises and settles in band steps.
- **Lights cast motion:** swaying lamps swing their pools; flames make shadows lean.
- **Reduced motion:** light holds steady; event lighting still shows, but as a single step change.

## H4. Verification

- Audio: the sequencer runs headless for 10 minutes without a repeated 30-second window; levels are measured (music peaks below the effects); every action triggers its effect; mute and duck settings work.
- Light: captured sequences show breathing and event lighting while staying palette-only (`fidelity.py` passes on every frame).
- Listening: each app's soundtrack is rendered to a 2-minute audio file in `evidence/` for Drew to hear before he plays.
