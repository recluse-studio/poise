#!/usr/bin/env python3
"""Original 600-second score for the Recluse Studio wordless-onboarding explainer.

Calm, bass-heavy downtempo ambience: tape hiss and room tone, drifting saw pads, a clean
round sub bass with upper harmonics, dusty soft kick, woody rim and brushed hats, a
mallet motif, Karplus-Strong plucks, an FM Rhodes and a soft sine lead. Every sound is
synthesized here with numpy/scipy; no samples, no imported audio, no generated audio.
The composition (chords, motif, lead, bass lines, drum patterns) is written for this
piece. The artists named in the brief informed mood only.

Structure, tempo (80 BPM, 3 s bars) and section boundaries come from ../sections.json.
Rendering is deterministic (fixed seed 20261204).

Run:
    uv run --no-project --with numpy --with scipy --with matplotlib python score.py
Writes:
    score.wav
        (48 kHz, stereo, 24-bit PCM, about -16 LUFS integrated, true peak <= -1.5 dBTP)
    spectrogram.png next to this file, plus a stats printout per section.
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, oaconvolve, resample_poly, sosfilt, stft

SR = 48000
SEED = 20261204
HERE = Path(__file__).resolve().parent
PLAN = json.loads((HERE.parent / "sections.json").read_text())
OUT_WAV = HERE / "score.wav"
OUT_PNG = HERE / "spectrogram.png"

BPM = PLAN["bpm"]
BEAT = 60.0 / BPM            # 0.75 s
BAR = 4 * BEAT               # 3.0 s
DUR = float(PLAN["duration"])
N = int(round(DUR * SR))
NBARS = int(round(DUR / BAR))  # 200
TAIL = 6 * SR                  # room for note tails past 600 s before trimming
TARGET_LUFS = -16.0
TP_LIMIT = -1.5

rng = np.random.default_rng(SEED)

# ------------------------------------------------------------------ plan lookups
SEC_OF_BAR, REL = [], []
for b in range(NBARS):
    t = b * BAR
    s = next(s for s in PLAN["sections"] if s["start"] <= t < s["end"])
    SEC_OF_BAR.append(s["id"])
    REL.append(b - int(round(s["start"] / BAR)))


def is_rest(b):
    """Bar 8 of every 8-bar phrase (counted from the section start) is bed only."""
    return SEC_OF_BAR[b] != "open" and REL[b] % 8 == 7


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


# Harmony: (bass root MIDI, upper voicing MIDI). D minor / Dorian colour, all warm extensions.
DM9 = (38, [53, 57, 60, 64])     # F A C E over D
BBMAJ9 = (34, [53, 57, 60, 62])  # F A C D over Bb
GM9 = (31, [53, 57, 58, 62])     # F A Bb D over G
FMAJ9 = (29, [52, 57, 60, 67])   # E A C G over F
AM7 = (33, [52, 55, 60, 64])     # E G C E over A
BBMAJ7 = (34, [53, 57, 62, 65])  # F A D F over Bb
C69 = (36, [52, 55, 57, 62])     # E G A D over C
ASUS = (33, [52, 57, 62, 64])    # E A D E over A
PROG_A = [DM9, DM9, BBMAJ9, GM9, FMAJ9, AM7, BBMAJ7, C69]
PROG_B = [BBMAJ9, AM7, GM9, DM9, BBMAJ9, FMAJ9, GM9, ASUS]
OPEN_PROG = [DM9] * 8 + [BBMAJ9] * 2


def chord(b):
    sec = SEC_OF_BAR[b]
    if sec == "open":
        return OPEN_PROG[REL[b]]
    prog = PROG_B if sec in ("teaching", "calm") else PROG_A
    return prog[REL[b] % 8]


# ------------------------------------------------------------------ dsp helpers
def sos_lp(hz, order=2):
    return butter(order, min(hz, SR / 2 - 200) / (SR / 2), "low", output="sos")


def sos_hp(hz, order=2):
    return butter(order, hz / (SR / 2), "high", output="sos")


def lp(x, hz, order=2):
    return sosfilt(sos_lp(hz, order), x, axis=-1)


def hp(x, hz, order=2):
    return sosfilt(sos_hp(hz, order), x, axis=-1)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR / 2), hi / (SR / 2)], "band", output="sos"), x, axis=-1)


def env_ar(n, a, hold, r):
    """Raised-cosine attack over a s, sustain until hold s, raised-cosine release over r s."""
    t = np.arange(n) / SR
    e = np.ones(n)
    ia = t < a
    e[ia] = 0.5 - 0.5 * np.cos(np.pi * t[ia] / a)
    ir = t >= hold
    u = np.minimum((t[ir] - hold) / r, 1.0)
    e[ir] *= 0.5 + 0.5 * np.cos(np.pi * u)
    return e


def db(x):
    return 20 * np.log10(max(float(x), 1e-12))


class Bus:
    """A stereo layer buffer; events are mixed in with equal-power panning."""

    def __init__(self, name):
        self.name = name
        self.x = np.zeros((2, N + TAIL), np.float32)

    def add(self, sig, t, gain=1.0, pan=0.0):
        i = int(round(t * SR))
        if i < 0 or i >= self.x.shape[1]:
            return
        sig = sig[: self.x.shape[1] - i] * gain
        th = (pan + 1) * np.pi / 4
        self.x[0, i:i + len(sig)] += (sig * np.cos(th)).astype(np.float32)
        self.x[1, i:i + len(sig)] += (sig * np.sin(th)).astype(np.float32)


# ------------------------------------------------------------------ automation
GRID_DT = 0.01
GRID = np.arange(0, DUR + GRID_DT / 2, GRID_DT)


def curve(points):
    """Piecewise-linear gain keyframes (seconds, gain), softened by a 1.2 s Hann window."""
    tt, gg = zip(*points)
    c = np.interp(GRID, tt, gg)
    w = np.hanning(int(1.2 / GRID_DT))
    w /= w.sum()
    pad = len(w)
    c = np.convolve(np.pad(c, pad, mode="edge"), w, mode="same")[pad:-pad]
    return c


def full_rate(c):
    return np.interp(np.arange(N) / SR, GRID, c).astype(np.float32)


def bar_active(c, b):
    i0, i1 = int(b * BAR / GRID_DT), int((b + 1) * BAR / GRID_DT) + 1
    return c[i0:i1].max() > 1e-3


AUTO = {
    # ambience bed
    "hiss": curve([(0, 0), (5, 1)] + [(586, 1), (598, 0)]),
    "room": curve([(0, 0), (4, 1)] + [(586, 1), (598, 0)]),
    "pad_dark": curve([(0, 0), (3, 0.0), (27, 1.0), (288, 1.0), (345, 0.55), (399, 0.75), (450, 0.9),
                       (501, 0.9), (540, 0.75), (579, 0.8), (586, 0.8), (597.5, 0)]),
    "pad_bright": curve([(0, 0), (288, 0), (300, 0.1), (345, 0.75), (351, 0.7), (399, 0.45), (450, 0.35),
                         (501, 0.25), (540, 0.35), (560, 0.65), (579, 0.55), (586, 0.4), (596, 0)]),
    "drone": curve([(0, 0), (30, 0), (36, 1), (585, 1), (597.5, 0)]),
    # bass line
    "bass": curve([(0, 0), (31, 0), (36, 0.75), (75, 0.75), (78, 0.85), (126, 0.85), (129, 1.0),
                   (288, 1.0), (294, 1.12), (348, 1.12), (354, 0.95), (399, 0.95), (402, 1.0),
                   (450, 1.0), (456, 0.75), (501, 0.75), (504, 0.85), (540, 0.85), (543, 1.0),
                   (582, 1.0), (589, 0)]),
    # drums
    "hat": curve([(0, 0), (54, 0), (60, 0.8), (75, 0.9), (126, 1.0), (234, 1.0), (240, 1.1), (288, 1.1),
                  (291, 1.0), (351, 1.0), (355, 0.7), (399, 0.7), (403, 1.0), (453, 1.0), (459, 0),
                  (519, 0), (525, 0.6), (540, 0.6), (543, 1.0), (580, 1.0), (586, 0)]),
    "kick": curve([(0, 0), (75, 0), (81, 0.8), (126, 0.8), (129, 1.0), (237, 1.0), (243, 0), (288, 0),
                   (294, 1.0), (450, 1.0), (454, 0), (501, 0), (507, 0.9), (540, 0.9), (543, 1.0),
                   (579, 1.0), (584, 0)]),
    "rim": curve([(0, 0), (81, 0), (87, 0.8), (126, 0.8), (129, 1.0), (453, 1.0), (458, 0), (507, 0),
                  (513, 0.9), (582, 0.9), (588, 0)]),
    # melodic layers
    "mallet": curve([(0, 0), (132, 0), (138, 1.0), (234, 1.0), (238, 0), (294, 0), (300, 0.9),
                     (351, 0.9), (355, 0), (543, 0), (549, 0.8), (579, 0.8), (583, 0)]),
    "pluck": curve([(0, 0), (240, 0), (246, 1.0), (291, 1.0), (297, 0), (546, 0), (552, 0.6),
                    (581, 0.6), (587, 0)]),
    "rhodes": curve([(0, 0), (351, 0), (357, 1.0), (399, 1.0), (405, 0.55), (450, 0.55), (456, 0),
                     (549, 0), (555, 0.55), (580, 0.55), (586, 0)]),
    "lead": curve([(0, 0), (402, 0), (408, 1.0), (447, 1.0), (453, 0), (552, 0), (558, 0.5),
                   (579, 0.5), (585, 0)]),
}

# Each layer is scaled so its RMS, where its automation is >= 0.5, hits this level before mastering.
TARGET_DB = {
    "hiss": -47, "room": -45, "pad_dark": -21, "pad_bright": -23, "drone": -19,
    "bass": -14.5, "kick": -21, "rim": -31, "hat": -33,
    "mallet": -25, "pluck": -28, "rhodes": -25, "lead": -25,
}
REVERB_SEND = {
    "pad_dark": 0.35, "pad_bright": 0.35, "drone": 0.0, "bass": 0.0, "hiss": 0.0, "room": 0.0,
    "kick": 0.05, "rim": 0.22, "hat": 0.16, "mallet": 0.32, "pluck": 0.3, "rhodes": 0.25, "lead": 0.45,
}
DRUM_DRY = curve([(0, 1), (501, 1), (504, 0.35), (537, 0.35), (543, 1), (600, 1)])  # mac is drier

# ------------------------------------------------------------------ instruments
def saw(f, n, phase0):
    return 2.0 * ((phase0 + f * np.arange(n) / SR) % 1.0) - 1.0


def pad_note(f, dur):
    """Three detuned naive saws per note (filtered later on the bus)."""
    n = int((dur + 2.2) * SR)
    e = env_ar(n, 1.6, dur + 0.4, 1.8)
    out = []
    for cents in (-7.0, 0.0, 6.0):
        out.append(saw(f * 2 ** (cents / 1200), n, rng.uniform()) * e)
    return out  # left, centre, right voices


def bass_note(f, dur, vel=1.0, sub_octave=False, phase0=0.0):
    """phase0 lets a note start in phase with the sub drone, so a shared root reinforces, never cancels."""
    n = int((dur + 0.15) * SR)
    t = np.arange(n) / SR
    fi = f * (1 + 0.008 * np.exp(-t * 40))          # tiny settle into pitch, no click
    ph = phase0 + 2 * np.pi * np.cumsum(fi) / SR
    body = np.sin(ph)
    sat = np.tanh(2.2 * body + 0.35) - np.tanh(0.35)  # adds 2nd and 3rd harmonics for small speakers
    sat = lp(sat, 650)
    x = body + 0.32 * sat
    if sub_octave:
        x += 0.45 * np.sin(ph / 2)
    return x * env_ar(n, 0.018, dur, 0.12) * vel


def kick(vel=1.0):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    f = 47 + 52 * np.exp(-t * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5) * (1 - np.exp(-t * 900))
    thump = lp(rng.standard_normal(n), 500) * np.exp(-t * 45) * 0.25
    dust = bp(rng.standard_normal(n), 1200, 3500) * np.exp(-t * 70) * 0.03
    x = np.tanh(1.3 * (body + thump)) + dust
    return lp(x, 2400) * vel


def rim(vel=1.0):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 470 * t) + 0.45 * np.sin(2 * np.pi * 1130 * t)) * np.exp(-t * 60)
    x += bp(rng.standard_normal(n), 700, 2400) * np.exp(-t * 110) * 0.5
    x *= 1 - np.exp(-t * 2500)
    return lp(x, 2800) * vel


def brush(vel=1.0, length=0.2):
    n = int(length * SR)
    t = np.arange(n) / SR
    e = np.minimum(1, t / 0.014) * np.exp(-t * 24)
    return lp(bp(rng.standard_normal(n), 2200, 9000), 8000) * e * vel


def mallet(f, dur, vel=1.0):
    n = int((dur + 1.6) * SR)
    t = np.arange(n) / SR
    mod = np.sin(2 * np.pi * f * 4 * t) * 1.1 * np.exp(-t * 14)
    x = np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 2.0)
    x += 0.18 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 5)
    x *= (1 - np.exp(-t * 400)) * env_ar(n, 0.001, dur + 0.6, 1.0)
    return x * vel


def pluck(f, dur, vel=1.0):
    """Karplus-Strong string with a darkened excitation (guitar-like, soft)."""
    n = int((dur + 1.2) * SR)
    p = max(2, int(round(SR / f)))
    buf = lp(rng.uniform(-1, 1, p * 3), 1600)[-p:]
    buf -= buf.mean()
    out = np.zeros(n + p)
    for k in range(0, n, p):
        out[k:k + p] = buf
        buf = 0.995 * 0.5 * (buf + np.roll(buf, -1))
    out = out[:n] * env_ar(n, 0.002, dur + 0.4, 0.8)
    return out / (np.abs(out).max() + 1e-9) * vel


def rhodes(f, dur, vel=1.0):
    n = int((dur + 1.4) * SR)
    t = np.arange(n) / SR
    idx = 1.3 * np.exp(-t * 2.6) + 0.2
    x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    x += 0.05 * np.sin(2 * np.pi * f * 7 * t) * np.exp(-t * 20)
    x *= np.exp(-t * 0.8) * env_ar(n, 0.004, dur, 0.5)
    return x * vel


def lead(f, dur, vel=1.0):
    n = int((dur + 0.9) * SR)
    t = np.arange(n) / SR
    vib = 0.005 * np.sin(2 * np.pi * 4.8 * t) * np.clip((t - 0.35) / 0.6, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * (1 + vib)) / SR
    x = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.07 * np.sin(3 * ph)
    return x * env_ar(n, 0.22, dur, 0.7) * vel


# ------------------------------------------------------------------ composition
# Motifs: per bar of the 8-bar phrase, (midi, beat offset, length in beats). Bar 8 rests.
MOTIF_A = [
    [(69, 0, 1.5), (72, 1.5, 0.5), (76, 2, 1), (74, 3, 1)],
    [(72, 0.5, 1), (69, 1.5, 2.5)],
    [(74, 0, 1), (72, 1, 0.5), (69, 1.5, 1), (65, 2.5, 1.5)],
    [(70, 1, 1), (69, 2, 2)],
    [(72, 0, 1.5), (76, 1.5, 0.5), (79, 2, 1), (76, 3, 1)],
    [(76, 0.5, 1), (72, 1.5, 2.5)],
    [(74, 0, 1), (69, 1, 1), (65, 2, 2)],
    [],
]
MOTIF_B = [
    [(65, 0, 1), (69, 1, 0.5), (72, 1.5, 1.5), (69, 3, 1)],
    [(76, 0, 1), (74, 1, 1), (72, 2, 2)],
    [(65, 0.5, 1), (69, 1.5, 1), (72, 2.5, 1.5)],
    [(74, 0, 1.5), (70, 1.5, 2.5)],
    [(69, 0, 1), (72, 1, 1), (76, 2, 2)],
    [(79, 0, 1), (76, 1, 1), (72, 2, 2)],
    [(74, 0.5, 1.5), (72, 2, 2)],
    [],
]
LEAD = [
    [(77, 0, 3), (76, 3, 1)],
    [(74, 0, 2), (72, 2, 2)],
    [(74, 0, 1.5), (77, 1.5, 2.5)],
    [(74, 0, 3.5)],
    [(72, 0, 2), (76, 2, 2)],
    [(79, 0, 1.5), (76, 1.5, 2.5)],
    [(74, 0, 2), (69, 2, 1.5)],
    [],
]
BASS_MODE = {"why": "long", "budget": "restrained", "first-minute": "main", "controls": "main",
             "feedback": "main", "hint-ladder": "deep", "teaching": "half", "story": "main",
             "calm": "long", "mac": "restrained", "one-system": "main", "close": "long"}
DRUM_MODE = {"why": "hat_only", "budget": "simple", "first-minute": "full", "controls": "full",
             "feedback": "full", "hint-ladder": "full", "teaching": "half", "story": "full",
             "calm": "full", "mac": "simple", "one-system": "full", "close": "full"}
SWING = 0.07  # beats of delay on the off 16ths


def swing(pos):
    return pos + (SWING if abs((pos % 0.5) - 0.25) < 1e-6 else 0.0)


def human():
    return rng.normal(0, 0.004)


def compose():
    buses = {k: Bus(k) for k in AUTO}
    pad_raw = Bus("pad_raw")
    kick_times = []
    bass_bars = np.zeros(NBARS, bool)

    # pads: merge repeated chords into one sustained note so held chords do not re-attack
    b = 0
    while b < NBARS:
        c = chord(b)
        e = b + 1
        while e < NBARS and chord(e) is c and SEC_OF_BAR[e] == SEC_OF_BAR[b] and not is_rest(e):
            e += 1
        dur = (e - b) * BAR
        if bar_active(AUTO["pad_dark"], b) or bar_active(AUTO["pad_bright"], b):
            for k, m in enumerate(c[1]):
                l, cc, r = pad_note(midi(m), dur)
                v = 1.0 - 0.08 * k
                pad_raw.add(l, b * BAR, v, pan=-0.6)
                pad_raw.add(cc, b * BAR, v, pan=0.0)
                pad_raw.add(r, b * BAR, v, pan=0.6)
        b = e

    for b in range(NBARS):
        sec, rel, tb = SEC_OF_BAR[b], REL[b], b * BAR
        root, upper = chord(b)
        if sec == "open" or is_rest(b):
            continue
        pre_rest = rel % 8 == 6

        # ---- bass line
        if bar_active(AUTO["bass"], b):
            mode = BASS_MODE[sec]
            if mode == "long":
                notes = [(0, 3.4, root, 0.9)]
            elif mode == "restrained":
                notes = [(0, 2.25, root, 1.0), (2.5, 1.25, root, 0.85)]
            elif mode == "half":
                notes = [(0, 2.6, root, 1.0), (3, 0.8, root + 12, 0.5)]
            else:
                notes = [(0, 1.5, root, 1.0), (1.75, 0.5, root + 12, 0.6), (2.5, 1.0, root, 0.9),
                         (3.5, 0.4, root + 7, 0.55)]
            if pre_rest:
                notes = [n for n in notes if n[0] < 3]
            for pos, ln, m, v in notes:
                t_on = tb + pos * BEAT
                buses["bass"].add(bass_note(midi(m), ln * BEAT, v, sub_octave=(mode == "deep" and m == 38),
                                            phase0=drone_phase_at(t_on, midi(m))), t_on)
            bass_bars[b] = True

        # ---- drums
        mode = DRUM_MODE[sec]
        if bar_active(AUTO["hat"], b):
            if mode == "half":
                hits = [(q, 0.7 if q in (0, 2) else 0.55) for q in (0, 1, 2, 3)]
            else:
                hits = [(q * 0.5, 0.85 if q % 2 == 0 else 0.6) for q in range(8)]
                if mode in ("full",) and not pre_rest:
                    hits += [(1.75, 0.35), (3.25, 0.3)]
            for pos, v in hits:
                buses["hat"].add(brush(v * rng.uniform(0.85, 1.1)), tb + (swing(pos) + human()) * BEAT,
                                 pan=0.3 + rng.uniform(-0.08, 0.08))
        if mode != "hat_only" and bar_active(AUTO["kick"], b):
            if mode == "half":
                kh = [(0, 1.0), (2.75, 0.45)]
            elif mode == "simple":
                kh = [(0, 1.0), (2.5, 0.8)]
            else:
                kh = [(0, 1.0), (1.75, 0.45), (2.5, 0.85)]
            for pos, v in kh:
                t = tb + (swing(pos) + human()) * BEAT
                buses["kick"].add(kick(v), t)
                kick_times.append((t, v))
        if mode != "hat_only" and bar_active(AUTO["rim"], b):
            rh = [(2, 1.0)] if mode == "half" else [(1, 1.0), (3, 0.9)]
            if mode == "full" and rel % 4 == 3 and not pre_rest:
                rh.append((3.75, 0.4))
            for pos, v in rh:
                buses["rim"].add(rim(v * rng.uniform(0.9, 1.05)), tb + (swing(pos) + human()) * BEAT, pan=-0.15)

        # ---- mallet motif
        if bar_active(AUTO["mallet"], b):
            if sec == "controls" or sec == "feedback":
                motif = MOTIF_B
            elif sec == "hint-ladder":
                motif = MOTIF_A if (rel // 8) % 2 == 0 else MOTIF_B
            else:
                motif = MOTIF_A
            for m, pos, ln in motif[rel % 8]:
                p = rng.uniform(-0.3, 0.3)
                buses["mallet"].add(mallet(midi(m), ln * BEAT, rng.uniform(0.8, 1.0)), tb + (pos + human()) * BEAT, pan=p)
                if sec == "one-system":
                    buses["mallet"].add(mallet(midi(m + 12), ln * BEAT, 0.25), tb + (pos + 0.01) * BEAT, pan=-p)

        # ---- plucks
        if bar_active(AUTO["pluck"], b):
            notes = sorted(m + 12 for m in upper)
            for j, (pos, idx) in enumerate(zip([0, 0.75, 1.5, 2.5, 3.25], [0, 2, 1, 3, 2])):
                if pre_rest and pos > 2.6:
                    continue
                buses["pluck"].add(pluck(midi(notes[idx]), 0.6 * BEAT, rng.uniform(0.6, 0.85)),
                                   tb + (swing(pos) + human()) * BEAT, pan=-0.35 + 0.18 * idx)

        # ---- rhodes
        if bar_active(AUTO["rhodes"], b):
            hits = [(0, 3.5, 0.9)] if sec == "teaching" else [(0, 1.5, 0.75), (2.5, 1.0, 0.6)]
            if sec == "teaching" and rel % 2 == 1:
                hits.append((2.5, 1.2, 0.45))
            for pos, ln, v in hits:
                for k, m in enumerate(upper):
                    buses["rhodes"].add(rhodes(midi(m), ln * BEAT, v * (1 - 0.1 * k)),
                                        tb + (pos + 0.012 * k) * BEAT, pan=-0.3 + 0.2 * k)

        # ---- lead
        if bar_active(AUTO["lead"], b):
            for m, pos, ln in LEAD[rel % 8]:
                buses["lead"].add(lead(midi(m), ln * BEAT), tb + pos * BEAT, pan=0.1)

    return buses, pad_raw, kick_times, bass_bars


# ------------------------------------------------------------------ sub drone pitch and phase
def drone_freq_phase():
    """Per-sample frequency and phase of the sub drone: each bar's root, gliding over 0.35 s."""
    bar_t = np.arange(NBARS) * BAR
    knots_t, knots_f = [], []
    for b in range(NBARS):
        knots_t += [bar_t[b] + 0.001, bar_t[b] + BAR - 0.35]
        knots_f += [midi(chord(b)[0])] * 2
    f = np.interp(np.arange(N) / SR, knots_t, knots_f)
    return f, 2 * np.pi * np.cumsum(f) / SR


DRONE_F, DRONE_PH = drone_freq_phase()


def drone_phase_at(t, f):
    """Starting phase for a note of frequency f at time t that matches the drone's phase."""
    i = min(int(round(t * SR)), N - 1)
    return (DRONE_PH[i] - 2 * np.pi * DRONE_F[i] / SR) * (f / DRONE_F[i])


# ------------------------------------------------------------------ continuous bed layers
def render_bed(buses, bass_bars):
    # tape hiss: band-limited noise with slow breathing
    breath = full_rate(np.clip(1 + 0.15 * np.convolve(rng.standard_normal(len(GRID)), np.hanning(300) / 150, "same"), 0.6, 1.4))
    for ch in range(2):
        buses["hiss"].x[ch, :N] = (bp(rng.standard_normal(N), 350, 7000) * breath).astype(np.float32)
        buses["room"].x[ch, :N] = hp(lp(rng.standard_normal(N), 260, 2), 45).astype(np.float32)
    # sub drone: continuous-phase sine on each bar's root (see drone_freq_phase), at 0.35 in
    # bars where the bass line plays and 0.75 elsewhere, so the two do not pile up
    bar_t = np.arange(NBARS) * BAR
    lvl = np.where(bass_bars, 0.35, 0.75)
    knots_t = np.repeat(bar_t, 2) + np.tile([0.001, BAR - 0.35], NBARS)
    l = uniform_filter1d(np.interp(np.arange(N) / SR, knots_t, np.repeat(lvl, 2)), int(0.4 * SR))
    ph = DRONE_PH
    d = (np.sin(ph) + 0.16 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)) * l
    buses["drone"].x[0, :N] = d.astype(np.float32)
    buses["drone"].x[1, :N] = d.astype(np.float32)


def kick_duck(kick_times):
    """Gentle sidechain: the kick lowers bass and drone by up to ~3 dB for ~150 ms."""
    g = np.zeros(N + TAIL, np.float32)
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    shape = (np.minimum(1, t / 0.006) * np.exp(-t / 0.12)).astype(np.float32)
    for tk, v in kick_times:
        i = int(tk * SR)
        seg = shape[: len(g) - i] * 0.3 * v
        g[i:i + len(seg)] = np.maximum(g[i:i + len(seg)], seg)
    return 1 - g[:N]


# ------------------------------------------------------------------ mastering
def reverb_ir(size=3.4):
    n = int(size * SR)
    t = np.arange(n) / SR
    ir = []
    for _ in range(2):
        x = rng.standard_normal(n) * np.exp(-6.9 * t / size) * np.minimum(1, t / 0.03)
        x = lp(x, 4200)
        x = np.concatenate([np.zeros(int(0.025 * SR)), x])
        ir.append(x / np.sqrt(np.sum(x ** 2)))
    return ir


def lufs(x):
    """ITU-R BS.1770-4 integrated loudness of a (2, n) 48 kHz signal."""
    s1 = [1.53512485958697, -2.69169618940638, 1.19839281085285, 1.0, -1.69065929318241, 0.73248077421585]
    s2 = [1.0, -2.0, 1.0, 1.0, -1.99004745483398, 0.99007225036621]
    y = sosfilt(np.array([s1, s2]), x, axis=-1)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    p = np.cumsum(np.concatenate([np.zeros((2, 1)), y ** 2], axis=1), axis=1)
    starts = np.arange(0, y.shape[1] - blk + 1, hop)
    z = ((p[:, starts + blk] - p[:, starts]) / blk).sum(0)
    lk = -0.691 + 10 * np.log10(z + 1e-20)
    z = z[lk > -70]
    rel = -0.691 + 10 * np.log10(z.mean()) - 10
    z = z[-0.691 + 10 * np.log10(z) > rel]
    return -0.691 + 10 * np.log10(z.mean())


def true_peak_db(x):
    m = 0.0
    step = 60 * SR
    for i in range(0, x.shape[1], step):
        seg = x[:, max(0, i - 64): i + step + 64]
        m = max(m, np.abs(resample_poly(seg, 4, 1, axis=1)).max())
    return db(m)


def limiter(x, ceiling_db):
    """Look-ahead peak limiter; gain never exceeds what keeps samples under the ceiling."""
    c = 10 ** (ceiling_db / 20)
    need = np.minimum(1.0, c / np.maximum(np.abs(x).max(0), 1e-9))
    w = int(0.08 * SR)
    g = uniform_filter1d(minimum_filter1d(need, 2 * w + 1), w)
    return x * g, db(g.min())


def master(mix):
    mix = hp(mix, 30, 4)                 # keep the sub clean: nothing below ~30 Hz
    mix = lp(mix, 13500, 2)              # tape-soft top
    mix /= np.abs(mix).max()
    mix = np.tanh(1.25 * mix) / np.tanh(1.25)   # gentle tape saturation
    # tape wow and flutter: variable delay, about +/-3 cents
    t = np.arange(mix.shape[1]) / SR
    delay = 0.004 + 0.0011 * np.sin(2 * np.pi * 0.23 * t) + 0.00006 * np.sin(2 * np.pi * 5.1 * t + 1.0)
    src = (t - delay) * SR
    mix = np.stack([np.interp(src, np.arange(mix.shape[1]), ch) for ch in mix])
    # final fade to true silence: everything is gone by 598.5 s
    fade = np.ones(mix.shape[1])
    i0, i1 = int(595.0 * SR), int(598.5 * SR)
    fade[i0:i1] = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, i1 - i0))
    fade[i1:] = 0
    fade[: int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR))
    mix *= fade

    gr = 0.0
    ceiling = -2.0
    for _ in range(6):
        g = TARGET_LUFS - lufs(mix)
        mix *= 10 ** (g / 20)
        mix, gr = limiter(mix, ceiling)
        L, tp = lufs(mix), true_peak_db(mix)
        print(f"  master pass: {L:.2f} LUFS, true peak {tp:.2f} dBTP, limiter max GR {-gr:.2f} dB", flush=True)
        if tp > TP_LIMIT - 0.1:
            ceiling -= tp - (TP_LIMIT - 0.2)
            continue
        if abs(L - TARGET_LUFS) < 0.05:
            break
    mix[:, i1:] = 0
    return mix


def write_wav24(path, x):
    path.parent.mkdir(parents=True, exist_ok=True)
    d = (rng.uniform(-0.5, 0.5, x.shape) + rng.uniform(-0.5, 0.5, x.shape))  # TPDF dither, 1 LSB
    q = np.round(x * 8388607.0 + d)
    q[:, int(598.5 * SR):] = 0
    q = np.clip(q, -8388608, 8388607).astype("<i4")
    inter = q.T.reshape(-1).view(np.uint8).reshape(-1, 4)[:, :3]
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(inter.tobytes())


# ------------------------------------------------------------------ analysis
def analyse(x):
    mono = x.mean(0)
    print("\nper-section RMS (stereo mean, dBFS) and sub 30-80 Hz level:")
    f, tt, Z = stft(mono, SR, nperseg=8192, noverlap=4096, boundary=None, padded=False)
    P = np.abs(Z) ** 2
    sub = 10 * np.log10(P[(f >= 30) & (f <= 80)].sum(0) + 1e-20)
    rows = []
    for s in PLAN["sections"]:
        seg = x[:, int(s["start"] * SR): int(s["end"] * SR)]
        r = db(np.sqrt(np.mean(seg ** 2)))
        m = (tt >= s["start"]) & (tt < s["end"])
        sb = np.median(sub[m]) - sub.max()
        rows.append((s["id"], s["start"], s["end"], r, sb))
        print(f"  {s['id']:<13}{s['start']:>4}-{s['end']:<4} RMS {r:6.1f} dBFS   sub (rel. max) {sb:6.1f} dB")
    # per-bar loudness smoothness and transient-to-bed check
    bar_rms = [db(np.sqrt(np.mean(x[:, int(b * BAR * SR): int((b + 1) * BAR * SR)] ** 2))) for b in range(NBARS)]
    steps = np.abs(np.diff(bar_rms[:195]))
    print(f"  largest bar-to-bar RMS change (bars 0-195): {steps.max():.1f} dB")
    w = int(0.01 * SR)
    p10 = uniform_filter1d(mono ** 2, w)
    worst = 0.0
    for b in range(5, 193):
        i0, i1 = int(b * BAR * SR), int((b + 1) * BAR * SR)
        worst = max(worst, db(np.sqrt(p10[i0:i1].max())) - db(np.sqrt(np.mean(mono[i0:i1] ** 2))))
    print(f"  worst 10 ms burst above its bar's RMS: {worst:.1f} dB")
    tail = x[:, int(598.5 * SR):]
    print(f"  last 1.5 s max |sample|: {np.abs(tail).max():.2e}")

    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    fl = np.geomspace(20, 16000, 420)
    S = 10 * np.log10(P + 1e-14)
    img = np.empty((len(fl), S.shape[1]))
    for j in range(S.shape[1]):
        img[:, j] = np.interp(fl, f, S[:, j])
    fig, (a1, a2) = plt.subplots(2, 1, figsize=(18, 8), gridspec_kw={"height_ratios": [3, 1]}, sharex=True)
    top = img.max()
    a1.imshow(img, origin="lower", aspect="auto", cmap="magma", vmin=top - 90, vmax=top,
              extent=[tt[0], tt[-1], 0, len(fl)])
    ticks = [20, 30, 50, 80, 120, 250, 500, 1000, 2000, 4000, 8000, 16000]
    a1.set_yticks([np.interp(np.log(v), np.log(fl), np.arange(len(fl))) for v in ticks])
    a1.set_yticklabels([str(v) for v in ticks])
    a1.set_ylabel("Hz (log)")
    a1.set_title("Wordless explainer score - spectrogram, 0-600 s, section boundaries marked")
    a2.plot(tt, sub - sub.max(), lw=0.7, color="#7a3")
    a2.set_ylabel("30-80 Hz (dB)")
    a2.set_ylim(-90, 3)
    a2.set_xlabel("seconds")
    for s in PLAN["sections"]:
        for a in (a1, a2):
            a.axvline(s["start"], color="w" if a is a1 else "#888", lw=0.6, alpha=0.7)
        a1.text(s["start"] + 2, len(fl) - 18, s["id"], color="w", fontsize=8)
    a2.set_xlim(0, 600)
    fig.tight_layout()
    fig.savefig(OUT_PNG, dpi=110)
    print(f"  spectrogram: {OUT_PNG}")
    return rows


def main():
    print("composing events ...", flush=True)
    buses, pad_raw, kick_times, bass_bars = compose()
    render_bed(buses, bass_bars)
    print("filtering pads ...", flush=True)
    raw = hp(pad_raw.x[:, :N].astype(np.float64), 140)
    del pad_raw
    buses["pad_dark"].x[:, :N] = lp(raw, 850, 2).astype(np.float32)
    buses["pad_bright"].x[:, :N] = lp(raw, 2700, 2).astype(np.float32)
    del raw
    duck = kick_duck(kick_times)

    BUS_FX = {
        "bass": lambda x: lp(hp(x, 30, 4), 1100, 2),
        "drone": lambda x: lp(hp(x, 30, 4), 400, 2),
        "kick": lambda x: hp(x, 35, 2),
        "rim": lambda x: hp(x, 250, 2),
        "hat": lambda x: lp(x, 8500, 2),
        "mallet": lambda x: hp(lp(x, 3200, 2), 180, 2),
        "pluck": lambda x: hp(lp(x, 2600, 2), 160, 2),
        "rhodes": lambda x: hp(lp(x, 2800, 2), 120, 2),
        "lead": lambda x: hp(lp(x, 2300, 2), 200, 2),
    }
    mix = np.zeros((2, N))
    send = np.zeros((2, N))
    print("mixing layers ...", flush=True)
    for name, bus in buses.items():
        x = bus.x[:, :N].astype(np.float64)
        del bus.x
        if name in BUS_FX:
            x = BUS_FX[name](x)
        if name == "lead":  # dotted-eighth echo, alternating sides
            d = int(0.75 * BEAT * SR)
            echo = np.zeros_like(x)
            for k, (g, side) in enumerate([(0.35, 1), (0.2, 0), (0.11, 1)]):
                sh = d * (k + 1)
                echo[side, sh:] += g * x.sum(0)[:-sh] * 0.5
            x = x + echo
        a = AUTO[name]
        level = full_rate(a)
        ref = x[:, full_rate((a >= 0.5).astype(float)) > 0.5]
        if ref.size:
            x *= 10 ** (TARGET_DB[name] / 20) / (np.sqrt(np.mean(ref ** 2)) + 1e-12)
        x *= level
        if name in ("bass", "drone"):
            x *= duck
        mix += x
        s = REVERB_SEND[name]
        if s:
            if name in ("kick", "rim", "hat"):
                send += x * (s * full_rate(DRUM_DRY))
            else:
                send += x * s
        print(f"  {name:<11} active RMS {db(np.sqrt(np.mean(x[:, level > 0.5] ** 2))) if (level > 0.5).any() else -99:6.1f} dBFS", flush=True)
        del x
    print("reverb ...", flush=True)
    send = hp(send, 220, 2)
    irl, irr = reverb_ir()
    mix[0] += 0.5 * oaconvolve(send[0], irl)[:N]
    mix[1] += 0.5 * oaconvolve(send[1], irr)[:N]
    del send
    peak_pre = np.abs(mix).max()
    print(f"pre-master peak {db(peak_pre):.1f} dBFS; mastering ...", flush=True)
    out = master(mix)
    print(f"final: {lufs(out):.2f} LUFS (internal BS.1770), true peak {true_peak_db(out):.2f} dBTP, "
          f"sample peak {db(np.abs(out).max()):.2f} dBFS ({np.abs(out).max():.4f})", flush=True)
    write_wav24(OUT_WAV, out)
    print(f"wrote {OUT_WAV}")
    if "--no-analysis" not in sys.argv:
        analyse(out)


if __name__ == "__main__":
    main()
