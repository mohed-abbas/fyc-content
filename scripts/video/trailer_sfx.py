"""Sound effects of the trailer (bande-annonce), synthesized here so they are ours and exactly timed.

Soft, tactile UI sounds in the spirit of product launch films: key clicks, ticks, pops, airy whooshes
and a few tuned chimes. The tuned ones are in D major, the key measured in the music (HitsLab pads).
Each sound gets a light synthetic room (short reverb) so they sit together. Peaks are normalised;
levels are set per cue in src/trailer/sfx.js.

    .venv/bin/python trailer_sfx.py        # writes public/audio/trailer/sfx/*.wav (48 kHz stereo)
"""
import wave
from pathlib import Path
import numpy as np

SR = 48000
OUT = Path(__file__).parent / "public" / "audio" / "trailer" / "sfx"
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(d, a, r):
    """attack a seconds, then exponential decay with time constant r"""
    t = t_(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / r)


def resonator(x, f, q):
    """2-pole band-pass; f and q can be arrays (time-varying)"""
    f = np.broadcast_to(f, x.shape); q = np.broadcast_to(q, x.shape)
    y = np.zeros_like(x); y1 = y2 = 0.0
    for i in range(len(x)):
        w = 2 * np.pi * f[i] / SR; r = 1 - w / (2 * q[i])
        y0 = (1 - r) * x[i] + 2 * r * np.cos(w) * y1 - r * r * y2
        y[i] = y0; y2, y1 = y1, y0
    return y


def room(x, wet=0.16, decay=0.7):
    ir = rng.standard_normal(int(decay * SR)) * np.exp(-t_(decay) / (decay / 5))
    ir[: int(0.012 * SR)] = 0
    tail = np.convolve(x, ir)
    tail /= np.abs(tail).max() + 1e-9
    y = np.concatenate([x, np.zeros(len(tail) - len(x))])
    return y + wet * tail * np.abs(x).max()


def bell(freq, d, decay):
    t = t_(d)
    parts = [(1, 1.0), (2.0, 0.35), (2.76, 0.18), (5.4, 0.06)]
    return sum(a * np.sin(2 * np.pi * freq * k * t) * np.exp(-t / (decay / k ** 0.7)) for k, a in parts) * np.minimum(1, t / 0.004)


def at(x, delay):
    return np.concatenate([np.zeros(int(delay * SR)), x])


def mix(*xs):
    n = max(len(x) for x in xs)
    return sum(np.pad(x, (0, n - len(x))) for x in xs)


def save(name, x, pan=None, peak=0.5):
    x = x / (np.abs(x).max() + 1e-9) * peak
    fade = int(0.01 * SR); x[-fade:] *= np.linspace(1, 0, fade)
    if pan is None:
        l = r = x
    else:                                      # pan: array from -1 (left) to 1 (right)
        p = np.interp(np.arange(len(x)), np.linspace(0, len(x), len(pan)), pan)
        l, r = x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)
    data = (np.stack([l, r], 1) * 32767).astype("<i2").tobytes()
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data)
    print(f"{name}.wav  {len(x) / SR:.2f} s")


D5, Fs5, A5, D6, A6, D7, D4, A4 = 587.33, 739.99, 880.0, 1174.66, 1760.0, 2349.32, 293.66, 440.0

OUT.mkdir(parents=True, exist_ok=True)
# key presses: a laptop-style key, dry. Each is a sharp press transient, a short low "thock" from the
# keycap bottoming out, a little plastic ring, then a softer release click. Four variants, plus the
# space bar (deeper, longer). No reverb: a wet tail on fast keys blurs into a hiss.
def key(f_body, f_plate, release, body=0.7, decay=0.011, d=0.09):
    t = t_(d)
    hit = np.diff(rng.standard_normal(len(t) + 1)) * np.exp(-t / 0.0012)
    thock = np.sin(2 * np.pi * f_body * t) * np.exp(-t / decay) * np.minimum(1, t / 0.0008)
    plate = resonator(rng.standard_normal(len(t)) * np.exp(-t / 0.003), f_plate, 9)
    up = at(np.diff(rng.standard_normal(int(0.02 * SR) + 1)) * np.exp(-t_(0.02) / 0.0009), release)[: len(t)]
    return 0.5 * hit + body * thock + 0.35 * plate + 0.25 * np.pad(up, (0, len(t) - len(up)))
for k, (fb, fp, rel) in enumerate([(210, 2300, 0.042), (240, 2700, 0.038), (190, 2100, 0.046), (225, 2500, 0.040)]):
    save(f"clic-{k + 1}", key(fb, fp, rel), peak=0.5)
save("espace", key(140, 1500, 0.055, body=0.9, decay=0.02, d=0.12), peak=0.5)
# tick: the ✓ marks and small landings, a muted pluck
x = np.sin(2 * np.pi * 1480 * t_(0.12)) * env(0.12, 0.001, 0.025) + 0.5 * resonator(rng.standard_normal(int(0.12 * SR)) * env(0.12, 0.0005, 0.006), 2600, 5)
save("tick", room(x, 0.12, 0.4), peak=0.5)
# slam: words landing, a soft low thump with a click on top
t = t_(0.25)
x = np.sin(2 * np.pi * (70 + 80 * np.exp(-t / 0.03)) * t) * env(0.25, 0.002, 0.07) + 0.25 * resonator(rng.standard_normal(len(t)) * env(0.25, 0.0005, 0.008), 2200, 4)
save("slam", room(x, 0.14, 0.5), peak=0.6)
# pop: a chip or card settling, a round bloop
t = t_(0.16)
x = np.sin(2 * np.pi * (660 + 340 * np.exp(-t / 0.02)) * t) * env(0.16, 0.002, 0.04)
save("pop", room(x, 0.12, 0.4), peak=0.45)
# whoosh: the transition edge, 1.1 s, a band of air swept up then down, moving right to left
d = 1.15; t = t_(d); s = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.6
fc = 350 + 2200 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
x = resonator(rng.standard_normal(len(t)), fc, 1.4) * s
save("whoosh", room(x, 0.2, 0.8), pan=np.linspace(0.7, -0.7, 50), peak=0.5)
# swish: a verdict card flying out, short and light
d = 0.45; t = t_(d); s = np.sin(np.pi * t / d) ** 2
x = resonator(rng.standard_normal(len(t)), 900 + 2600 * t / d, 1.8) * s
save("swish", room(x, 0.15, 0.5), pan=np.linspace(-0.4, 0.5, 20), peak=0.45)
# thud: « undefined », a deep soft drop
t = t_(1.0)
x = np.sin(2 * np.pi * (42 + 60 * np.exp(-t / 0.08)) * t) * env(1.0, 0.004, 0.22)
x += 0.15 * resonator(rng.standard_normal(len(t)) * env(1.0, 0.002, 0.05), 180, 2)
save("thud", room(x, 0.25, 1.2), peak=0.75)
# sparkle: a star popping, three glassy notes very close together
x = mix(*[at(bell(f, 0.7, 0.18), dl) for f, dl in [(A6, 0), (D7, 0.035), (A6 * 1.5, 0.07)]])
save("etincelle", room(x, 0.22, 0.9), pan=None, peak=0.35)
# chime: the λ landing, a D major chord rolled up
x = mix(*[at(bell(f, 2.6, 0.9), dl) for f, dl in [(D5, 0), (Fs5, 0.045), (A5, 0.09), (D6, 0.135)]])
save("carillon", room(x, 0.25, 1.4), peak=0.5)
# end: the sign-off, a low open fifth that rings out
x = mix(bell(D4, 4.0, 1.6), at(bell(A4, 3.9, 1.5), 0.06), at(bell(D5, 3.8, 1.3), 0.12))
save("fin", room(x, 0.3, 1.8), peak=0.55)
