# 40 秒版的音效和配乐（第一次手机亮有提示音，第二次静音；配乐只在实验和过渡段）：numpy 合成，按 audio/cues.json 放置，和口播混成 audio/final.wav（-14 LUFS）。
# 风格：界面音效在前（震动、翻面、弹出、点击、计时 tick），音乐退后：很轻的五声音阶拨弦，开头 2.5 秒和闪电那一下不放。
import json, wave, subprocess
import numpy as np
SR = 44100
cues = json.load(open('audio/cues.json')); DUR = cues['DUR']; T = cues['T']
N = int((DUR + 1) * SR); out = np.zeros(N); mus = np.zeros(N); rng = np.random.default_rng(3)
def env(n, a, d):
    t = np.arange(n) / SR; e = np.exp(-t / d); return e * np.clip(t / a, 0, 1) if a > 0 else e
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * ((f > lo) & (f < hi)), len(x))
def add(*xs):
    n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def put(buf, t, s, g):
    i = int(t * SR)
    if 0 <= i < N: j = min(N, i + len(s)); buf[i:j] += s[: j - i] * g
def tone(f, dur, d, a=0.003):
    n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, a, d)
def noise(dur, lo, hi, a, d):
    n = int(dur * SR); return bp(rng.standard_normal(n), lo, hi) * env(n, a, d)
def buzz():
    n = int(0.24 * SR); t = np.arange(n) / SR; g = np.clip(t / 0.01, 0, 1) * np.clip((0.24 - t) / 0.02, 0, 1)
    return (np.sign(np.sin(2 * np.pi * 172 * t)) * 0.35 + np.sin(2 * np.pi * 86 * t) * 0.6) * g
def flip():
    s = noise(0.18, 600, 5000, 0.02, 0.05); s[: int(0.05 * SR)] += tone(220, 0.05, 0.02)[: int(0.05 * SR)] * 0.5; return s
def pop(): return add(tone(880, 0.12, 0.04) * 0.7, tone(1320, 0.1, 0.03) * 0.3)
def click(): return add(tone(2200, 0.03, 0.006), noise(0.02, 2000, 8000, 0.0005, 0.004) * 0.4)
def tick(): return tone(1800, 0.02, 0.005)
def no(): s = np.zeros(int(0.4 * SR)); a = tone(520, 0.1, 0.03); s[: len(a)] += a; k = int(0.14 * SR); s[k:k + len(a)] += tone(390, 0.1, 0.03); return s
def typing(): s = np.zeros(int(0.9 * SR)); [s.__setitem__(slice(int(i * 0.12 * SR), int(i * 0.12 * SR) + int(0.02 * SR)), tick()[: int(0.02 * SR)] * 0.6) for i in range(7)]; return s
def thud(): n = int(0.5 * SR); t = np.arange(n) / SR; f = 50 + 70 * np.exp(-t / 0.03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.12)
def whoosh(): n = int(0.4 * SR); t = np.arange(n) / SR; return bp(rng.standard_normal(n), 400, 4000) * np.sin(np.pi * t / 0.4) ** 2
def zap():
    c = noise(0.6, 1500, 9000, 0.001, 0.08); c *= (rng.random(len(c)) > 0.6); return add(thud() * 1.2, c * 0.9)
def draw(): n = int(1.2 * SR); t = np.arange(n) / SR; return bp(rng.standard_normal(n), 2500, 7000) * 0.25 * np.sin(np.pi * t / 1.2)
def hit(): return add(thud() * 1.3, noise(0.06, 800, 6000, 0.001, 0.015) * 0.5)
def bell(): return add(tone(1318.5, 0.9, 0.35) * 0.6, tone(1975.5, 0.9, 0.25) * 0.3)
LIB = {'ding': lambda: add(tone(1568, 0.5, 0.18) * 0.6, np.pad(tone(2093, 0.5, 0.2) * 0.5, (int(0.09 * SR), 0))), 'bag': lambda: noise(0.6, 1500, 7000, 0.02, 0.15) * (0.5 + 0.5 * np.sin(np.arange(int(0.6 * SR)) / SR * 40)), 'buzz': buzz, 'flip': flip, 'pop': pop, 'click': click, 'tick': tick, 'no': no, 'typing': typing, 'thud': thud, 'whoosh': whoosh, 'zap': zap, 'draw': draw, 'hit': hit, 'bell': bell}
GAIN = {'ding': 0.35, 'bag': 0.25, 'buzz': 0.5, 'flip': 0.22, 'pop': 0.16, 'click': 0.22, 'tick': 0.1, 'no': 0.18, 'typing': 0.25, 'thud': 0.5, 'whoosh': 0.2, 'zap': 0.7, 'draw': 0.25, 'hit': 0.6, 'bell': 0.18}
for c in cues['CUES']: put(out, c['t'] - (0.15 if c['sfx'] == 'whoosh' else 0), LIB[c['sfx']](), GAIN[c['sfx']])
# 配乐：拨弦，D 大调五声，每半拍一个音，四小节一循环；开头 2.5 秒、闪电前后、结尾最后 1 秒静
scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25]
pattern = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 6, 5, 4, 2, 4]
def pluck(f):
    n = int(0.6 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.002, 0.18)
t0, step, k = T['exp'], 0.3, 0
while t0 < T['meal'] - 0.3:
    quiet = (T['zap'] - 0.6 < t0 < T['zap'] + 1.0) or (T['choice'] + 4.0 < t0 < T['answer'])
    if not quiet: put(mus, t0, pluck(scale[pattern[k % 16]] / 2), 0.5 if k % 4 == 0 else 0.3)
    if k % 8 == 0 and not quiet: put(mus, t0, tone(73.42, 2.4, 0.9, 0.05), 0.5)
    t0 += step; k += 1
out = out / max(1e-9, np.abs(out).max()) * 0.8; mus = mus / max(1e-9, np.abs(mus).max()) * 0.8
def wav(name, x):
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
wav('audio/sfx.wav', out); wav('audio/music.wav', mus)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/voice.wav', '-i', 'audio/sfx.wav', '-i', 'audio/music.wav', '-filter_complex',
  f'[1]volume=0.55[s];[2]volume=0.12[m];[0][s][m]amix=inputs=3:normalize=0:duration=longest,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=11[a]',
  '-map', '[a]', '-ar', '48000', '-ac', '2', 'audio/final.wav'], check=True)
print('ok')
