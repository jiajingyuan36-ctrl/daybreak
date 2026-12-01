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

# ═══ 10.4 秒以后：按口播短句对点 ═══
CH = json.load(open('audio/caps.json'))['CH']; NAR = json.load(open('narration.json'))['lines']
ck = lambda i, k: CH[i][k]['t0']; LN0 = lambda i: NAR[i]['t0']; LN1 = lambda i: NAR[i]['t1']
def beep(f=1000, d=0.09): return tone(f, d + 0.05, d * 0.6, 0.004)
def heart(): return add(thud(70, 38, 0.12), noise(0.06, 40, 200, 0.004, 0.03) * 0.4)
def roll(t0, n, g=0.28): 
    for i in range(n): put(sfx, t0 + 0.09 + i * 0.035, tick(0.85 + 0.03 * i), g)
Q0, P0, LA, LB, LIFE, MED, E2, E3 = LN0(4) - 0.35, LN0(8) - 0.3, 52.1, 59.7, LN0(14) - 0.3, 75.0, LN0(21) - 0.25, 110.7
put(sfx, 10.4, whoosh(0.3), 0.18)
tc = ck(2, 0) + 0.05                                  # 计数器：越滚越慢的咔嗒
for k in range(26): put(sfx, tc + 1.9 * (1 - (1 - k / 26) ** 0.5), tick(1.2), 0.16)
put(sfx, ck(2, 2) - 0.3, whoosh(0.4), 0.12)
for k in range(1, 10): put(sfx, ck(2, 3) + 0.07 * k, tick(1.4 - 0.05 * k), 0.3)
put(sfx, ck(3, 1) - 0.1, stamp(), 0.55)
put(sfx, Q0 - 0.3, whoosh(0.35), 0.15)
put(sfx, ck(4, 1), clack(), 0.3)                       # 勾上
roll(ck(5, 1) - 0.08, 3); roll(ck(5, 1) + 0.04, 2)
put(sfx, ck(5, 2), add(tone(880, 0.12, 0.04) * 0.7, tone(1320, 0.1, 0.03) * 0.3), 0.25)
t = LN1(5)
while t < LN0(6) - 0.05: put(sfx, t, tick(1.6), 0.22); t += 0.25      # 倒计时
put(sfx, ck(6, 0) - 0.05, stamp(), 0.85); put(sfx, ck(6, 0) + 0.02, stamp(), 0.6); put(sfx, ck(6, 0) - 0.05, thud(80, 36, 0.3), 0.6)
put(sfx, ck(7, 0) + 0.2, whoosh(0.4), 0.14); put(sfx, ck(7, 1), add(tone(660, 0.15, 0.05), tone(990, 0.12, 0.04) * 0.4), 0.2)
put(sfx, P0 - 0.25, whoosh(0.3), 0.14)
roll(ck(8, 1) - 0.08, 4); roll(ck(8, 1) + 0.04, 4); roll(ck(8, 2) - 0.08, 4); roll(ck(8, 2) + 0.04, 4)
put(sfx, LN0(9) + 0.15, tick(1.5), 0.25); put(sfx, LN0(9) + 0.27, tick(1.5), 0.25)
put(sfx, ck(10, 2), stamp(), 0.7); put(sfx, ck(10, 4), add(tone(520, 0.12, 0.05), tone(780, 0.1, 0.04) * 0.3), 0.2)
for k in range(4): put(sfx, ck(11, 1) + 0.1 + k * 0.05, clack(), 0.2)
put(sfx, ck(11, 2), thud(130, 60, 0.1), 0.6)
# 放大镜
put(sfx, ck(12, 0) - 0.05, whoosh(0.9), 0.16); put(sfx, ck(12, 1) + 0.1, bell(1318.5, 3.5, 1.2), 0.12); put(sfx, ck(12, 1) + 0.1, stamp(), 0.45)
put(sfx, ck(12, 3), whoosh(0.75), 0.13); put(sfx, ck(12, 4) - 0.1, bp(rng.standard_normal(int(0.9 * SR)), 2500, 9000) * np.sin(np.pi * np.arange(int(0.9 * SR)) / (0.9 * SR)) ** 2, 0.1)
put(sfx, LB - 0.35, whoosh(0.35), 0.16)
tp = LB + 0.12; put(sfx, tp, stamp(), 0.85); put(sfx, tp + 0.08, stamp(), 0.6); put(sfx, tp, thud(70, 34, 0.4), 0.6); put(sfx, tp, bell(587.3, 3.5, 1.6), 0.1)
# 平时 / 价签
roll(LIFE + 0.1, 3); roll(LIFE + 0.2, 3); put(sfx, ck(14, 1), add(tone(880, 0.12, 0.04), tone(1320, 0.1, 0.03) * 0.3), 0.2)
put(sfx, ck(15, 0), stamp(), 0.5); put(sfx, ck(15, 0), thud(60, 30, 0.4), 0.4)
for k in (2, 3, 4): put(sfx, ck(15, k) - 0.25 + 0.18, add(stamp() * 0.6, noise(0.25, 800, 5000, 0.002, 0.06) * 0.5), 0.55)
put(sfx, MED - 0.55, whoosh(0.5), 0.18)
# 医学：心跳、监护仪
for tb in (75.4, 75.62, 76.45, 76.67, 77.5, 77.72): put(sfx, tb, heart(), 0.55)
tE = LN0(17)
for n in range(5): put(sfx, tE + 0.1 + (0.36 * 225) / 346 + n * 0.65, beep(), 0.12)
roll(ck(18, 1) - 0.1, 4); put(sfx, ck(18, 3) - 0.1, stamp(), 0.6); put(sfx, ck(18, 3) - 0.1, thud(90, 40, 0.2), 0.4)
for i in range(7): put(sfx, ck(19, 0) + 0.3 + i * 0.06, tick(1.0), 0.18)
put(sfx, ck(19, 2), add(tone(660, 0.15, 0.05), tone(990, 0.12, 0.04) * 0.4), 0.22)
put(sfx, LN0(20) - 0.05, thud(60, 30, 0.5), 0.5); put(sfx, ck(20, 1) + 0.25, stamp(), 0.7); put(sfx, ck(20, 1) + 0.33, stamp(), 0.5)
put(sfx, ck(20, 4) - 0.05, thud(110, 45, 0.18), 0.8); put(sfx, ck(20, 4) - 0.05, clack(), 0.3)
# 结尾
put(sfx, E2, whoosh(0.6), 0.12); roll(ck(21, 1) - 0.1, 4)
put(sfx, LN0(22) - 0.3, bell(880, 3.5, 1.8), 0.14); put(sfx, LN0(22) - 0.3, bell(1318.5, 3.5, 1.4), 0.06)
CE = ck(23, 1) + 0.32; LANDE = CE + 0.22
put(sfx, E3 + 0.5, tick(1.0), 0.28); put(sfx, CE - 1.82, tick(1.0), 0.3)
for k in range(2): put(sfx, CE - 0.08 + k * 0.05 + 0.11, clack(), 0.4)
put(sfx, LANDE, thud(120, 45, 0.22), 0.85); put(sfx, LANDE, bell(880), 0.16); put(sfx, LANDE + 0.004, bell(1318.5, 3.5, 1.0), 0.07)

# 铺底：很低的 55Hz + 空气噪声，进位时鼓一下，切到大数字后更安静
t = np.arange(N) / SR
air = bp(rng.standard_normal(N), 150, 2500)
amp = 0.5 + 0.5 * np.exp(-np.maximum(0, t - T['land']) / 1.2) * (t > T['land'])
amp *= np.where(t < T['cutB'], 1.0, 0.55) * np.clip(t / 0.4, 0, 1) * np.clip((DUR + 0.3 - t) / 0.6, 0, 1)
amp *= np.where(t < 10.4, 1.0, 1.0)
drone = np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 82.4 * t) * 0.2 + air * 0.25
# 和声铺底：10.4 秒后进来，每段一个和弦，交叉淡化；医学段换成小调、更暗
CH_SEC = [(10.4, [146.8, 220.0, 277.2, 329.6]), (Q0, [123.5, 185.0, 220.0, 293.7]), (LA, [98.0, 146.8, 185.0, 277.2]), (LIFE, [146.8, 220.0, 277.2, 329.6]), (MED, [123.5, 146.8, 185.0, 220.0]), (E2, [146.8, 220.0, 293.7, 370.0]), (DUR + 1, [])]
pad = np.zeros(N)
for (a, fs), (b, _) in zip(CH_SEC[:-1], CH_SEC[1:]):
    w = np.clip((t - a + 0.8) / 1.6, 0, 1) * np.clip((b - t + 0.8) / 1.6, 0, 1)
    for k, f in enumerate(fs): pad += np.sin(2 * np.pi * f * t + k) * (0.5 / (k + 1) ** 0.5) * (1 + 0.15 * np.sin(2 * np.pi * (0.13 + 0.05 * k) * t)) * w
pad *= np.where((t > MED) & (t < E2), 0.6, 1.0) * np.clip((t - 10.4) / 1.5, 0, 1) * np.clip((DUR - t) / 2.0, 0, 1)
pad = pad / max(1e-9, np.abs(pad).max())
bed = drone * amp + pad * 0.55

sfx = sfx / max(1e-9, np.abs(sfx).max()) * 0.85; bed = bed / max(1e-9, np.abs(bed).max()) * 0.8
def wav(name, x):
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
wav('audio/sfx.wav', sfx); wav('audio/bed.wav', bed)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/voice.wav', '-i', 'audio/sfx.wav', '-i', 'audio/bed.wav', '-filter_complex',
  f'[0]aresample=48000[v];[1]volume=0.5[s];[2]volume=0.11[b];[v][s][b]amix=inputs=3:normalize=0:duration=longest,atrim=0:{DUR},loudnorm=I=-14:TP=-1.5:LRA=11[a]',
  '-map', '[a]', '-ar', '48000', '-ac', '2', 'audio/final.wav'], check=True)
print('ok')
