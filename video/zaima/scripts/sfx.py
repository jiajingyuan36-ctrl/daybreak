# 第五期《在吗》样片的声音：numpy 合成，和口播混成 audio/final.wav，再补到 -14 LUFS（audio/final_lufs.wav）。
# 声音调色板：真手机的声音（震动、打字、发送）、深夜屋里的底噪、恐怖片字卡的低频和不和谐音、等待时的紧张长音和越来越快的心跳。
import json, wave, subprocess
import numpy as np
SR = 48000
NARJ = json.load(open('narration.json')); DUR = NARJ['DUR']; NAR = NARJ['lines']; CH = json.load(open('audio/caps.json'))['CH']
ck = lambda i, k: CH[i][k]['t0']; LN = lambda i: NAR[i]['t0']
N = int((DUR + 0.6) * SR); sfx = np.zeros(N); bed = np.zeros(N); rng = np.random.default_rng(11)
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
def sq(f, dur, d=None, a=0.001, duty=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; w = np.where((t * f) % 1 < duty, 1.0, -1.0); return w * (env(n, a, d) if d else np.clip(t / a, 0, 1) * np.clip((dur - t) / 0.01, 0, 1))
def noise(dur, lo, hi, a, d):
    n = int(dur * SR); return bp(rng.standard_normal(n), lo, hi) * env(n, a, d)
def thud(f0=110, f1=42, d=0.16):
    n = int(0.7 * SR); t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t / 0.035); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, d)
def bell(f=880, r=3.5, d=1.4, I0=2.2):
    n = int(2.5 * SR); t = np.arange(n) / SR; I = I0 * np.exp(-t / 0.5); return np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * r * t)) * env(n, 0.003, d)
def crush(x, bits=4, hold=6):
    y = np.repeat(x[::hold], hold)[: len(x)]; q = 2 ** bits; return np.round(y * q) / q
def punch(p=1.0, big=1.0):
    return add(thud(130 * p, 45, 0.12 * big) * 1.0, noise(0.09, 1200, 9000, 0.0005, 0.018) * 0.9, crush(sq(220 * p, 0.06, 0.03), 3, 4) * 0.25)
def sweep(f0, f1, dur, wave='sin'):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) if wave == 'sin' else np.sign(np.sin(ph)); return s * np.sin(np.pi * t / dur) ** 0.6
def glitch(dur, seed=0):
    r = np.random.default_rng(seed); n = int(dur * SR); out = np.zeros(n); i = 0
    while i < n:
        L = int(r.uniform(0.012, 0.06) * SR); k = r.integers(3)
        if k == 0: s = crush(r.standard_normal(L) * 0.6, 3, int(r.integers(4, 20)))
        elif k == 1: s = sq(r.uniform(300, 2400), L / SR, None, 0.0005, 0.25) * 0.5
        else: s = np.zeros(L)
        m = min(L, len(s), n - i); out[i:i + m] += s[:m]; i += L
    return out


ck = lambda i, k: CH[i][k]['t0']
ASK = ck(0, 2) - 0.05; REPLY = ck(1, 0) + 0.15; SEND = ck(1, 0) + 0.75; TYPE1 = ck(1, 1) + 0.35; STOP = ck(1, 2) - 0.02; TYPE2 = ck(1, 3) - 0.02; PUSH = ck(2, 0) - 0.15; THINK = ck(2, 1) - 0.25
DROP = 0.25; TAP = ASK - 0.22; OPEN = TAP + 0.42
# 深夜屋里的底噪（从第 0 帧就有，很轻）
n = int(DUR * SR); th = np.arange(n) / SR; room = (np.sin(2 * np.pi * 50 * th) * 0.25 + bp(rng.standard_normal(n), 90, 320) * 0.35 + bp(rng.standard_normal(n), 3000, 7000) * 0.03) * np.clip(th / 0.05, 0, 1); put(bed, 0, room, 0.22)
# 通知落下：手机“嗡”两下 + 提示音 + 心里一沉的低频
n = int(0.42 * SR); th = np.arange(n) / SR; env2 = ((th < 0.17) | ((th > 0.24) & (th < 0.41))).astype(float); buzz = bp(np.sign(np.sin(2 * np.pi * 165 * th)) * 0.3 * env2 * (1 + 0.3 * np.sin(2 * np.pi * 23 * th)), 80, 900)
put(sfx, DROP - 0.02, buzz, 0.85); put(sfx, DROP + 0.02, tone(1174.7, 0.25, 0.08), 0.24); put(sfx, DROP + 0.11, tone(1568, 0.3, 0.12), 0.22); put(sfx, DROP, thud(64, 32, 0.5), 0.45)
# 点开通知：轻点一下 + 往里推的气声
put(sfx, TAP, add(noise(0.02, 1500, 7000, 0.0005, 0.005), tone(600, 0.03, 0.01) * 0.3), 0.35); put(sfx, TAP + 0.08, add(sweep(300, 1200, 0.3) * 0.4, noise(0.3, 800, 5000, 0.05, 0.08) * 0.3), 0.18)
# 聊天里“在吗”冒出来：很轻的一声
put(sfx, ASK + 0.02, add(tone(880, 0.12, 0.04), tone(1320, 0.1, 0.03) * 0.4), 0.12)
# 回“在”：拼音三下 + 选字一下 + 发送
for dt in (0.1, 0.24, 0.37, 0.52): put(sfx, REPLY + dt, add(noise(0.025, 1500, 7000, 0.0005, 0.006), tone(380, 0.03, 0.008) * 0.3), 0.35)
put(sfx, SEND, add(sweep(500, 1800, 0.18) * 0.6, noise(0.18, 2000, 8000, 0.01, 0.05) * 0.3), 0.3)
# ════ 全片时间点（和画面同一套） ════
LE = lambda i: NAR[i]['t1']
WAIT = ck(3, 0) - 0.2; MIN48 = ck(3, 1) - 0.1; BIN = ck(4, 0) - 0.6; BSC = BIN + 0.6; SCI = ck(4, 1); ZAP = ck(4, 2)
OPT1 = ck(5, 0); OPT2 = ck(5, 1); CROWD = ck(6, 0); EARLY = ck(6, 1); OKAY = ck(6, 2); PAIN = ck(7, 0); WAITW = ck(7, 1)
UCL = ck(8, 0) - 0.35; UCL1 = ck(8, 1); GUESS = ck(8, 2); TENSE = ck(9, 0); PEAK = ck(9, 1); HALFW = ck(9, 2)
HALF = LN(10) - 0.3; SMALL = ck(10, 1); BIG = ck(10, 2); GUESSX = ck(10, 3); ONLY = ck(10, 4)
FIN = ck(11, 0); MSG = LE(11) + 0.3; SCARE = LE(12) + 0.05; HEART = ck(13, 0); MEAL = ck(13, 1)
TIP = LN(14) - 0.35; TIP1 = ck(14, 0); NOZ = ck(14, 1); ONCE = ck(14, 2); TSEND = ONCE + 1.35; END = LN(15) - 0.35; LEO = ck(15, 0); SEND2 = ck(16, 1)
def drone(t0, t1, f, att=0.6):
    n = int((t1 - t0) * SR); th = np.arange(n) / SR; d = (np.sin(2 * np.pi * f * th) + np.sin(2 * np.pi * f * 1.059 * th) * 0.8 + np.sin(2 * np.pi * f * 2 * th) * 0.2) * np.clip(th / att, 0, 1) ** 1.5
    d += bp(rng.standard_normal(n), 200, 1200) * 0.25 * np.clip(th / 1.0, 0, 1); f10 = int(0.012 * SR); d[-f10:] *= np.linspace(1, 0, f10); return d
def hb(t, g=0.5): put(sfx, t, add(thud(68, 36, 0.11), noise(0.05, 40, 200, 0.004, 0.02) * 0.4), g); put(sfx, t + 0.18, add(thud(60, 34, 0.09), noise(0.04, 40, 200, 0.004, 0.02) * 0.3), g * 0.64)
def beats(t0, t1, b0, b1, g=0.5):
    t = t0
    while t < t1 - 0.05: hb(t, g); t += 60 / (b0 + (b1 - b0) * (t - t0) / max(0.01, t1 - t0))
def tap(t, g=0.3): put(sfx, t, add(noise(0.025, 1500, 7000, 0.0005, 0.006), tone(380, 0.03, 0.008) * 0.3), g)
def pop(t, f=880, g=0.14): put(sfx, t, add(tone(f, 0.12, 0.04), tone(f * 1.5, 0.1, 0.03) * 0.4), g)
def whoosh(t, dur=0.4, g=0.2, up=True): put(sfx, t, add(sweep(250 if up else 1200, 1200 if up else 250, dur) * 0.4, noise(dur, 500, 5000, dur * 0.6, dur * 0.3) * 0.35), g)
def zap(t, g=0.3): put(sfx, t, add(crush(bp(rng.standard_normal(int(0.18 * SR)), 1500, 9000), 3, 3) * env(int(0.18 * SR), 0.001, 0.05), sq(90, 0.15, 0.06) * 0.3), g)
# ── 正在输入：紧张长音；“停了”硬切；“又输入”再起来 ──
put(bed, TYPE1, drone(TYPE1, STOP, 110), 0.28); put(bed, TYPE2, drone(TYPE2, BIN + 0.3, 123.5), 0.3)
put(sfx, STOP, tone(2200, 0.05, 0.01), 0.04)
# 推镜 + 念头卡 + 心跳
put(sfx, PUSH, add(sweep(150, 900, 0.9) * 0.4, noise(0.9, 300, 3000, 0.4, 0.3) * 0.25), 0.25)
beats(PUSH + 0.2, BIN, 78, 112)
for i in range(8): put(sfx, THINK + 2.0 * (1 - (1 - i / 8) ** 1.6), add(noise(0.05, 2500, 9000, 0.001, 0.012), tone(900 + 60 * i, 0.05, 0.015) * 0.3), 0.16)
whoosh(WAIT, 0.6, 0.12, False); put(sfx, MIN48, add(tone(1600, 0.05, 0.015), noise(0.02, 3000, 8000, 0.0005, 0.004)), 0.1)
# ── 钻进那颗点 → 实验室 ──
put(sfx, BIN, sweep(200, 2400, 0.62), 0.16); put(sfx, BIN + 0.1, noise(0.55, 800, 8000, 0.45, 0.06), 0.25)
put(sfx, BSC, add(thud(55, 28, 0.9), noise(0.6, 60, 400, 0.005, 0.25) * 0.5), 0.8)
n = int((UCL - BSC) * SR); th = np.arange(n) / SR; mri = (np.sin(2 * np.pi * 60 * th) * 0.35 + np.sin(2 * np.pi * 120 * th) * 0.12) * np.clip(th / 0.4, 0, 1) * np.clip((n - np.arange(n)) / (0.3 * SR), 0, 1); put(bed, BSC, mri, 0.25)
k = 0
while BSC + 0.5 + k * 0.16 < PAIN - 0.2: put(bed, BSC + 0.5 + k * 0.16, add(noise(0.03, 300, 2000, 0.001, 0.01), tone(240, 0.03, 0.01) * 0.4), 0.05 * (1 if k % 4 else 1.6)); k += 1   # 核磁的“哒哒”声
put(sfx, SCI, tone(1760, 0.12, 0.05), 0.08); zap(ZAP, 0.28); zap(ZAP + 0.35, 0.16)
pop(OPT1, 784); pop(OPT2, 988)
for i in range(32): put(sfx, CROWD + i * 0.012, tone(1400 + 20 * (i % 8), 0.03, 0.008), 0.03)
for j in range(9): put(sfx, EARLY + j * 0.06, tone(659 * 2 ** (j / 12), 0.12, 0.05), 0.07)
for j in range(3): zap(OKAY + j * 0.12, 0.1)
put(sfx, PAIN, thud(90, 45, 0.25), 0.4); put(sfx, WAITW, add(thud(52, 26, 1.0), noise(0.8, 60, 300, 0.005, 0.3) * 0.4), 0.75)
for j in range(6): put(sfx, WAITW + 0.3 + j * 0.27, tone(660, 0.06, 0.03), 0.05)
# ── 2016：画曲线 ──
whoosh(UCL - 0.1, 0.45, 0.16); put(sfx, UCL + 0.1, bell(523.3, 2.0, 1.2, 1.0), 0.08); put(sfx, UCL1 + 0.2, sweep(300, 600, 0.6), 0.06)
for j in range(int((TENSE - GUESS) / 0.6)): put(sfx, GUESS + j * 0.6, tone(1000, 0.04, 0.01), 0.05)
n = int(1.1 * SR); th = np.arange(n) / SR; u = th / 1.1; f = 300 + 500 * 4 * u * (1 - u); put(sfx, TENSE, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** 0.5, 0.08)
pop(PEAK + 0.6, 1175, 0.1); put(sfx, HALFW, add(thud(60, 30, 0.6), bell(440, 2.0, 1.6, 1.2) * 0.3), 0.55)
# ── 回到聊天：一半一半 ──
whoosh(HALF - 0.1, 0.5, 0.16, False); put(bed, HALF, drone(HALF, MSG - 0.25, 116.5, 1.2), 0.24)
beats(HALF + 0.6, MSG - 0.3, 96, 132, 0.45)
put(sfx, SMALL, sweep(500, 800, 0.3), 0.05); put(sfx, BIG, sweep(800, 400, 0.3), 0.05)
for j in range(int((ONLY - GUESSX) / 0.09)): put(sfx, GUESSX + j * 0.09, tone(900 + 200 * (j % 2), 0.025, 0.006), 0.03)
put(sfx, ONLY + 0.1, tone(2000, 0.04, 0.01), 0.06)
# ── 揭晓：全静 → 消息进来 → 恐怖片闪回 → 泄气 ──
n = int(0.42 * SR); th = np.arange(n) / SR; env2 = ((th < 0.17) | ((th > 0.24) & (th < 0.41))).astype(float); buzz2 = bp(np.sign(np.sin(2 * np.pi * 165 * th)) * 0.3 * env2 * (1 + 0.3 * np.sin(2 * np.pi * 23 * th)), 80, 900)
put(sfx, MSG - 0.05, buzz2, 0.8); pop(MSG, 1046, 0.18)
put(sfx, SCARE, add(thud(52, 24, 1.0), bell(415.3, 1.414, 1.4, 2.5) * 0.25, bell(440, 1.5, 1.4, 2.5) * 0.2), 0.75)
for j, (f0, f1) in enumerate([(311, 293), (277, 220)]): put(sfx, SCARE + 0.45 + j * 0.32, sweep(f0, f1, 0.34 if j == 0 else 0.6, 'sq') * 0.5, 0.09)   # 泄气的两声
beats(HEART, HEART + 1.6, 120, 72, 0.4)
for i in range(8): put(sfx, HEART + i * 0.12 + 0.35, add(noise(0.08, 300, 3000, 0.002, 0.03), thud(140, 80, 0.04) * 0.4), 0.12)
whoosh(HEART, 0.5, 0.12, False)
# ── 提示：打字、删掉、再打一整句、发送 ──
n = int((DUR - TIP) * SR); th = np.arange(n) / SR; pad = (np.sin(2 * np.pi * 130.8 * th) + np.sin(2 * np.pi * 164.8 * th) * 0.7 + np.sin(2 * np.pi * 196 * th) * 0.6 + np.sin(2 * np.pi * 261.6 * th + 0.3 * np.sin(2 * np.pi * 0.25 * th)) * 0.3) * np.clip(th / 1.2, 0, 1) * np.clip((n - np.arange(n)) / (0.8 * SR), 0, 1); put(bed, TIP, pad, 0.12)
tap(TIP1 + 0.25); tap(TIP1 + 0.45)
put(sfx, NOZ, add(sq(110, 0.18, 0.08) * 0.5, noise(0.1, 200, 1500, 0.002, 0.04) * 0.3), 0.14); tap(NOZ + 0.32, 0.25); tap(NOZ + 0.48, 0.25)
for j in range(22): tap(ONCE + j * 0.042, 0.22)
put(sfx, TSEND, add(sweep(500, 1800, 0.18) * 0.6, noise(0.18, 2000, 8000, 0.01, 0.05) * 0.3), 0.3)
# ── 结尾：分享面板、Leo、选中 ──
whoosh(END + 0.1, 0.45, 0.14); put(sfx, LEO - 0.1, bell(659.3, 2.0, 1.6, 0.8), 0.1)
tap(SEND2, 0.35); put(sfx, SEND2 + 0.08, add(tone(1318.5, 0.2, 0.08), np.pad(tone(1760, 0.3, 0.12), (int(0.08 * SR), 0))), 0.14)

# ── 混音 ──
def read(p):
    w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768; sr = w.getframerate()
    if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
    return np.interp(np.arange(int(len(a) * SR / sr)) * sr / SR, np.arange(len(a)), a)
v = read('audio/voice.wav'); voice = np.zeros(N); voice[: min(N, len(v))] = v[:N]
# 人声在的时候铺底让一让
venv = np.convolve(np.abs(voice), np.ones(4800) / 4800, 'same'); duck = 1 - 0.45 * np.clip(venv / 0.04, 0, 1)
mix = voice * 1.0 + sfx * 0.5 + bed * 0.6 * duck
mix = mix[: int(DUR * SR)]; mix /= max(1e-9, np.abs(mix).max()) / 0.9
with wave.open('audio/mix.wav', 'w') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,volume=0.7dB,alimiter=limit=0.89', '-ar', '48000', '-ac', '2', 'audio/final_lufs.wav'], check=True)
print('ok')
