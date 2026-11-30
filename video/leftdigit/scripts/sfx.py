# 第三期前 10 秒的声音：numpy 合成，和口播混成 audio/final.wav（-14 LUFS）。
# 声音调色板（夜印玻璃）：机械滚轮的咔嗒、进位落定的低频一下、玻璃 FM 钟声、孔版「印」上去的纸面闷响；底下一层很轻的低频铺底，不放旋律。
import json, wave, subprocess, math
import numpy as np
SR = 48000
C = json.load(open('audio/cues.json')); DUR = C['DUR']; T = C['T']
N = int((DUR + 0.5) * SR); sfx = np.zeros(N); bed = np.zeros(N); rng = np.random.default_rng(7)
def env(n, a, d):
    t = np.arange(n) / SR; e = np.exp(-t / d); return e * np.clip(t / a, 0, 1) if a > 0 else e
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * ((f > lo) & (f < hi)), len(x))
def put(buf, t, s, g):
    i = int(t * SR)
    if i < 0: s = s[-i:]; i = 0
    j = min(N, i + len(s)); buf[i:j] += s[: j - i] * g
def add(*xs):
    n = max(len(x) for x in xs); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def tone(f, dur, d, a=0.002):
    n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, a, d)
def noise(dur, lo, hi, a, d):
    n = int(dur * SR); return bp(rng.standard_normal(n), lo, hi) * env(n, a, d)
def tick(pitch=1.0):   # 滚轮过一格：塑料咔嗒，带一点金属共振
    return add(noise(0.04, 1800 * pitch, 9000, 0.0003, 0.004) * 0.9, tone(3100 * pitch, 0.04, 0.006) * 0.35, tone(1250 * pitch, 0.05, 0.01) * 0.25)
def clack(): return add(noise(0.08, 900, 7000, 0.0005, 0.012), tone(780, 0.1, 0.03) * 0.5, tone(2300, 0.06, 0.01) * 0.3)
def thud(f0=110, f1=42, d=0.16):
    n = int(0.6 * SR); t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t / 0.035); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, d)
def bell(f=880, r=3.5, d=1.4):  # 玻璃感 FM 钟声
    n = int(2.5 * SR); t = np.arange(n) / SR; I = 2.2 * np.exp(-t / 0.5); return np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * r * t)) * env(n, 0.003, d)
def stamp():  # 孔版印上去：纸面闷响 + 一小股纸摩擦
    return add(thud(140, 60, 0.07) * 0.8, noise(0.12, 300, 3500, 0.001, 0.03) * 0.6)
def whoosh(dur=0.35):
    n = int(dur * SR); t = np.arange(n) / SR; return bp(rng.standard_normal(n), 500, 6000) * np.sin(np.pi * t / dur) ** 2

# 十分位滚轮：和画面同一个公式，每过一格咔嗒一下（越滚越慢）
def tenths(t):
    u = t - T['carry']; r0, r1, tau = 5, 1.1, 0.3
    return 10 + r0 * u if u < 0 else 10 + r1 * u + (r0 - r1) * tau * (1 - math.exp(-u / tau))
prev = math.floor(tenths(0))
for k in range(1, int(T['cutB'] * 1000)):
    t = k / 1000; v = math.floor(tenths(t))
    if v != prev: put(sfx, t, tick(1.0 + 0.04 * (v % 3)), 0.32); prev = v
# 进位：个位到万位一格格咔嗒，最后 7→8 落定是一声重的
for k in range(5):
    t0 = T['carry'] - 0.08 + k * 0.045
    put(sfx, t0 + 0.11, clack(), 0.35 + 0.05 * k)
put(sfx, T['land'], thud(120, 45, 0.22), 0.9); put(sfx, T['land'], bell(880), 0.16); put(sfx, T['land'] + 0.004, bell(1318.5, 3.5, 1.0), 0.07)
# −1,500 印上去：橙版、粉版两下
put(sfx, T['price'], stamp(), 0.8); put(sfx, T['price'] + 0.08, stamp(), 0.55); put(sfx, T['price'], thud(70, 34, 0.35), 0.55)
# 硬切前一口气
put(sfx, T['cutB'] - 0.3, whoosh(0.32), 0.22)
# 大数字滚进来：从右往左 6 位
for base in (T['n1'], T['n2']):
    for i in range(6): put(sfx, base + 0.09 + i * 0.035, tick(0.85 + 0.03 * i), 0.3)
    put(sfx, base + 0.3, thud(160, 70, 0.06), 0.35)
put(sfx, T['n2'] + 0.32, tick(1.3), 0.25)
# 车印上去
put(sfx, T['car'], stamp(), 0.75); put(sfx, T['car'] + 0.09, stamp(), 0.55)

# 铺底：很低的 55Hz + 空气噪声，进位时鼓一下，切到大数字后更安静
t = np.arange(N) / SR
air = bp(rng.standard_normal(N), 150, 2500)
amp = 0.5 + 0.5 * np.exp(-np.maximum(0, t - T['land']) / 1.2) * (t > T['land'])
amp *= np.where(t < T['cutB'], 1.0, 0.6) * np.clip(t / 0.4, 0, 1) * np.clip((DUR + 0.3 - t) / 0.6, 0, 1)
bed = (np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 82.4 * t) * 0.2 + air * 0.25) * amp

sfx = sfx / max(1e-9, np.abs(sfx).max()) * 0.85; bed = bed / max(1e-9, np.abs(bed).max()) * 0.8
def wav(name, x):
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
wav('audio/sfx.wav', sfx); wav('audio/bed.wav', bed)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/voice.wav', '-i', 'audio/sfx.wav', '-i', 'audio/bed.wav', '-filter_complex',
  f'[0]aresample=48000[v];[1]volume=0.5[s];[2]volume=0.09[b];[v][s][b]amix=inputs=3:normalize=0:duration=longest,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=11[a]',
  '-map', '[a]', '-ar', '48000', '-ac', '2', 'audio/final.wav'], check=True)
print('ok')
