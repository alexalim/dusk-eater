"""Bubble sounds for swallowing things (tester: "물체랑 닿을 때 너무 깽깽깽깽 … 버블버블하게 귀여운 소리로").

Each material's eat sound is a little cluster of bubbles instead of a knock or a clang: a bubble is a sine whose pitch
rises as it closes (the "뽁"), with a 2 ms start and a quick fade. The material only sets how many bubbles, how big
(lower = bigger) and how fast they come: a building is a slow gurgle of big ones, a soft toy a few tiny ones.
Writes plain 44.1 kHz WAV files; they are softened, levelled and AAC-encoded with FFmpeg afterwards.

usage: python3 tools/audio/bubbles.py <outdir>   (no dependencies)
"""
import math
import random
import struct
import sys
import wave

SR = 44100
# name: (bubbles, base pitch Hz, pitch spread, gap s, bubble length s, pitch rise)
MATERIALS = {
    'eat_pop':      (2, 760, 0.25, 0.055, 0.07, 0.9),
    'eat_soft':     (3, 980, 0.20, 0.040, 0.05, 0.8),
    'eat_plant':    (3, 640, 0.25, 0.050, 0.07, 0.9),
    'eat_wood':     (2, 480, 0.20, 0.060, 0.09, 0.8),
    'eat_metal':    (2, 820, 0.15, 0.060, 0.08, 0.7),
    'eat_stone':    (2, 360, 0.15, 0.070, 0.10, 0.8),
    'eat_balloon':  (3, 900, 0.30, 0.045, 0.06, 1.1),
    'eat_bicycle':  (3, 560, 0.25, 0.050, 0.07, 0.9),
    'eat_car':      (4, 320, 0.30, 0.060, 0.11, 0.8),
    'eat_bus':      (5, 260, 0.30, 0.065, 0.13, 0.8),
    'eat_boat':     (5, 300, 0.35, 0.060, 0.12, 0.9),
    'eat_building': (6, 220, 0.35, 0.075, 0.15, 0.8),
    'eat_fountain': (10, 820, 0.50, 0.030, 0.05, 1.0),
    # the sounds heard all the time in play (tester, build 134: "깡깡 휘익 휘익"): the swallow, a combo step, the bolt's
    # quick steps and stepping into the sun, all bubbles too; the sun's one sinks instead of rising (a soft "뿌우")
    'gulp_small':   (1, 620, 0.05, 0.000, 0.09, 0.6),
    'gulp_big':     (2, 300, 0.10, 0.070, 0.13, 0.6),
    'combo':        (1, 880, 0.05, 0.000, 0.08, 0.5),
    'dash':         (1, 1050, 0.10, 0.000, 0.035, 0.4),
    'sunlight':     (2, 520, 0.05, 0.090, 0.18, -0.35),
    # people and animals (tester, build 136: "먹을 때 훼익 히익 헤엑 쉐엑 … 귀여운 소리로"): no more cries, hisses or
    # bleats; each is a little tune of bubbles in its own register: people a quick bright "뾰롱", small creatures higher
    # and quicker, big ones low and slow, and a zombie (and its 으엑) a pair that sinks instead of rising
    'eat_person_high': (2, 1150, 0.05, 0.065, 0.07, 0.7),
    'eat_person_low':  (2, 820, 0.05, 0.070, 0.08, 0.7),
    'eat_cat':         (3, 1350, 0.08, 0.045, 0.045, 0.5),
    'eat_chicken':     (3, 1050, 0.10, 0.050, 0.05, 0.6),
    'eat_gull':        (2, 1250, 0.08, 0.060, 0.06, 0.6),
    'eat_sheep':       (2, 700, 0.08, 0.080, 0.09, 0.6),
    'eat_camel':       (2, 460, 0.08, 0.090, 0.11, 0.6),
    'eat_cow':         (2, 340, 0.08, 0.100, 0.13, 0.6),
    'eat_zombie':      (2, 380, 0.05, 0.110, 0.13, -0.3),
    'yuck':            (3, 420, 0.05, 0.100, 0.12, -0.35),
    # the last instrument effects heard in play (tester: "기계음 같은 건 웬만하면 제거하고 귀엽게"): a clock tick, a hit, a
    # shard, a spit, growing a tier, nightfall and the reindeer were plucked strings, a cello thud and a synth pad; now a
    # tiny 톡, a low 퐁퐁, a sparkle that bubbles up, a 퐁, a rising run, a slow soft fall and a jingle of bubbles
    'tick':            (1, 1250, 0.02, 0.000, 0.04, 0.4),
    'hit':             (3, 300, 0.10, 0.060, 0.12, 0.6),
    'shard':           (4, 1100, 0.08, 0.050, 0.06, 0.9),
    'spit':            (2, 560, 0.05, 0.050, 0.08, 0.8),
    'grow':            (6, 520, 0.03, 0.060, 0.08, 0.8),
    'night':           (5, 700, 0.03, 0.140, 0.14, -0.3),
    'eat_reindeer':    (3, 900, 0.10, 0.050, 0.06, 0.8),
}


def bubble(buf, at, f0, dur, rise, amp):
    """Add one bubble at `at` seconds: f rises from f0 to f0 * (1 + rise), a 2 ms start, an exponential fade."""
    n0, n = int(at * SR), int(dur * SR)
    phase = 0.0
    for i in range(n):
        t = i / SR
        f = f0 * (1 + rise * (t / dur) ** 1.5)
        phase += 2 * math.pi * f / SR
        env = min(1.0, t / 0.002) * math.exp(-t / (dur * 0.35))
        j = n0 + i
        if j < len(buf):
            buf[j] += amp * env * math.sin(phase)


def render(name, spec, seed):
    count, base, spread, gap, dur, rise = spec
    rnd = random.Random(seed)
    total = gap * (count - 1) + dur * 1.6 + 0.08
    buf = [0.0] * int(total * SR)
    for k in range(count):
        at = k * gap * rnd.uniform(0.75, 1.25)
        f0 = base * (1 + rnd.uniform(-spread, spread)) * (1 + 0.08 * k)  # the cluster drifts up a little: it bubbles away
        bubble(buf, at, f0, dur * rnd.uniform(0.8, 1.2), rise, rnd.uniform(0.55, 0.9) * (1 - 0.06 * k))
    peak = max(abs(x) for x in buf) or 1
    return [x / peak * 0.8 for x in buf]


def write(path, samples):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, x)) * 32767)) for x in samples))


if __name__ == '__main__':
    out = sys.argv[1]
    for k, (name, spec) in enumerate(MATERIALS.items()):
        write(f'{out}/{name}.wav', render(name, spec, 100 + k))
        print(name)
