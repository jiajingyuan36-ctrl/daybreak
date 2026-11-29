# 配乐与音效：全部用 numpy 合成，按 audio/cues.json 的事件时间放置，再和口播混在一起。
# 用法：python3 scripts/sfx.py   →  audio/music.wav（铺底 + 音效）、audio/final.wav（含口播，-14 LUFS 由 ffmpeg 统一）
# 设计：没有旋律。心跳只在开头 12 秒；对焦声很轻；记忆点第一次出现和声；口播期间不放密集的音效。
import json, wave, subprocess
import numpy as np

SR = 44100
cues = json.load(open('audio/cues.json'))
DUR = cues['DUR']
N = int(DUR * SR) + SR
out = np.zeros(N)
rng = np.random.default_rng(7)

def env(n, a, d):  # 指数包络：a 起音秒数，d 衰减时间常数
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    if a > 0: e *= np.clip(t / a, 0, 1)
    return e

def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))

def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * ((f > lo) & (f < hi)), len(x))

def put(t, sig, gain):
    i = int(t * SR)
    if i < 0 or i >= N: return
    j = min(N, i + len(sig)); out[i:j] += sig[: j - i] * gain

def thump(f0, f1, dur, d):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.04)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.004, d)

def heart(strength=1.0):
    a = thump(95, 48, 0.35, 0.09) + 0.25 * lowpass(rng.standard_normal(int(0.35 * SR)), 180) * env(int(0.35 * SR), 0.002, 0.03)
    b = thump(80, 44, 0.35, 0.08) * 0.7
    s = np.zeros(int(0.6 * SR)); s[: len(a)] += a; k = int(0.19 * SR); s[k : k + len(b)] += b
    return s * strength

def click(f, dur=0.012, d=0.004):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * env(n, 0.0005, d)

def lock():  # 相机对焦提示：两声很短的高音
    s = np.zeros(int(0.12 * SR)); a = click(1900, 0.03, 0.012); b = click(2500, 0.04, 0.014)
    s[: len(a)] += a; k = int(0.055 * SR); s[k : k + len(b)] += b
    return s

def noise_swell(dur, lo, hi, attack, d):
    n = int(dur * SR)
    return bandpass(rng.standard_normal(n), lo, hi) * env(n, attack, d)

def whoosh():
    n = int(0.45 * SR); t = np.arange(n) / SR
    return bandpass(rng.standard_normal(n), 300, 3500) * np.sin(np.pi * t / 0.45) ** 2

def snap():
    s = thump(160, 60, 0.6, 0.12) * 0.9
    s[: int(0.03 * SR)] += bandpass(rng.standard_normal(int(0.03 * SR)), 1500, 9000) * env(int(0.03 * SR), 0.0005, 0.006) * 0.8
    return s

def hit():
    s = thump(70, 36, 1.4, 0.32)
    s[: int(0.05 * SR)] += lowpass(rng.standard_normal(int(0.05 * SR)), 900) * env(int(0.05 * SR), 0.001, 0.015) * 0.6
    return s

def swell():  # 「聚光灯效应」：一段从无到有的气声，落在这个词上
    n = int(1.4 * SR); t = np.arange(n) / SR
    return bandpass(rng.standard_normal(n), 200, 2200) * (t / 1.4) ** 3 * 0.8

def scatter():
    s = np.zeros(int(1.3 * SR))
    for k in range(26):
        i = int(rng.uniform(0, 1.2) * SR); c = click(rng.uniform(2200, 4200), 0.01, 0.003) * rng.uniform(0.3, 0.8)
        s[i : i + len(c)] += c
    return s

def low():
    return thump(55, 41, 2.2, 0.7) * 0.8

def pad(freqs, dur, attack, release):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t + i) * (0.9 ** i) for i, f in enumerate(freqs))
    e = np.clip(t / attack, 0, 1) * np.clip((dur - t) / release, 0, 1)
    return lowpass(s, 900) * e

LIB = {
    'heart': lambda: heart(1.0), 'heartSlow': lambda: heart(0.6), 'drop': lambda: click(1100, 0.08, 0.018) + 0.4 * click(700, 0.08, 0.03),
    'lock': lock, 'tick': lambda: click(2600), 'untick': lambda: click(1300, 0.02, 0.006), 'whoosh': whoosh, 'snap': snap, 'hit': hit,
    'swell': swell, 'scatter': scatter, 'low': low,
}
GAIN = {'heart': 0.55, 'heartSlow': 0.45, 'drop': 0.35, 'lock': 0.12, 'tick': 0.07, 'untick': 0.07, 'whoosh': 0.22, 'snap': 0.6, 'hit': 0.65, 'swell': 0.18, 'scatter': 0.12, 'low': 0.4}
for c in cues['CUES']:
    if c['sfx'] == 'chord': continue
    s = LIB[c['sfx']](); lead = 1.4 if c['sfx'] == 'swell' else (0.2 if c['sfx'] == 'whoosh' else 0)
    put(c['t'] - lead, s, GAIN[c['sfx']])

T = cues['T']
# 铺底：极低的嗡声，心跳那段之后才进来；「为什么」和「问你」两段略降；记忆点换成和弦
t = np.arange(N) / SR
bed = (np.sin(2 * np.pi * 41.2 * t) + 0.5 * np.sin(2 * np.pi * 82.4 * t + 1)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t))
bed += 0.35 * lowpass(rng.standard_normal(N), 140)
shape = np.clip((t - T['stop']) / 2.5, 0, 1) * np.clip((T['sig'][0] - t) / 1.5, 0, 1)
out += bed * shape * 0.06
# 记忆点：一个低沉的长和弦（D、A、E、升F），从拉开那一刻起，到结尾前慢慢收
sig0 = T['sig'][0]; cd = T['card'] - sig0 + 2.5
put(sig0, pad([73.42, 110.0, 164.81, 185.0, 220.0], cd, 1.8, 4.0), 0.09)

peak = np.max(np.abs(out)); out = out / max(peak, 1e-9) * 0.7
with wave.open('audio/music.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
# 混音：口播优先，音乐和音效整体压低 8 dB；最后统一到 -14 LUFS，峰值 -1.5 dBTP
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/voice.wav', '-i', 'audio/music.wav', '-filter_complex',
    f'[0]volume=1.0[v];[1]volume=0.4[m];[v][m]amix=inputs=2:normalize=0:duration=longest,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=11[a]',
    '-map', '[a]', '-ar', '48000', '-ac', '2', 'audio/final.wav'], check=True)
print('ok', DUR)
