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
ASK = ck(0, 2) - 0.05; REPLY = ck(1, 0) + 0.15; SEND = ck(1, 0) + 0.75; TYPE1 = ck(1, 1) + 0.35; STOP = ck(1, 2) - 0.02; TYPE2 = ck(1, 3) - 0.02; PUSH = ck(2, 0) - 0.15; THINK = ck(2, 1) - 0.25; CUT = 0.92
def cut_at(x, t0, t1):  # 让一个声音在 t1 硬切（10ms 收尾）
    n = int((t1 - t0) * SR); x = x.copy()
    if n < len(x): x[n:] = 0; f = int(0.01 * SR); x[max(0, n - f):n] *= np.linspace(1, 0, min(f, n))
    return x
# 恐怖片字卡：低频重击 + 不和谐的钟 + 一根很高的弦，0.92 秒硬切
hk = add(thud(52, 24, 1.4) * 1.0, bell(415.3, 1.414, 2.0, 2.5) * 0.25, bell(440, 1.5, 2.0, 2.5) * 0.22, bell(622.3, 1.33, 2.0, 2.0) * 0.18, noise(1.5, 60, 500, 0.003, 0.6) * 0.35)
n = int(1.2 * SR); th = np.arange(n) / SR; screech = np.sin(2 * np.pi * (2550 - 120 * th) * th) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * th)) * np.clip(th / 0.15, 0, 1) * 0.08
put(sfx, 0.05, cut_at(add(hk, screech), 0.05, CUT), 0.9)
# 深夜屋里的底噪（切进聊天之后）
n = int((DUR - CUT) * SR); th = np.arange(n) / SR; room = (np.sin(2 * np.pi * 50 * th) * 0.25 + bp(rng.standard_normal(n), 90, 320) * 0.35 + bp(rng.standard_normal(n), 3000, 7000) * 0.03) * np.clip(th / 0.08, 0, 1); put(bed, CUT, room, 0.22)
# 消息进来：手机震一下 + 两声提示
n = int(0.32 * SR); th = np.arange(n) / SR; buzz = np.sign(np.sin(2 * np.pi * 160 * th)) * 0.3 * (np.sin(np.pi * np.clip(th / 0.32, 0, 1)) ** 0.5) * (1 + 0.3 * np.sin(2 * np.pi * 23 * th)); buzz = bp(buzz, 80, 900)
put(sfx, ASK - 0.02, buzz, 0.7); put(sfx, ASK + 0.02, tone(1174.7, 0.25, 0.08), 0.22); put(sfx, ASK + 0.11, tone(1568, 0.3, 0.12), 0.2)
# 回“在”：拼音三下 + 选字一下 + 发送
for dt in (0.1, 0.24, 0.37, 0.52): put(sfx, REPLY + dt, add(noise(0.025, 1500, 7000, 0.0005, 0.006), tone(380, 0.03, 0.008) * 0.3), 0.35)
put(sfx, SEND, add(sweep(500, 1800, 0.18) * 0.6, noise(0.18, 2000, 8000, 0.01, 0.05) * 0.3), 0.3)
# 正在输入：紧张的长音，“停了”硬切成静，“又输入”再起来，更高
def drone(t0, t1, f):
    n = int((t1 - t0) * SR); th = np.arange(n) / SR; d = (np.sin(2 * np.pi * f * th) + np.sin(2 * np.pi * f * 1.059 * th) * 0.8 + np.sin(2 * np.pi * f * 2 * th) * 0.2) * np.clip(th / 0.6, 0, 1) ** 1.5
    d += bp(rng.standard_normal(n), 200, 1200) * 0.25 * np.clip(th / 1.0, 0, 1); f10 = int(0.012 * SR); d[-f10:] *= np.linspace(1, 0, f10); return d
put(bed, TYPE1, drone(TYPE1, STOP, 110), 0.28); put(bed, TYPE2, drone(TYPE2, DUR, 123.5), 0.3)
put(sfx, STOP, tone(2200, 0.05, 0.01), 0.04)
# 推镜 + 心跳越来越快 + 每张念头卡轻轻一下
put(sfx, PUSH, add(sweep(150, 900, 0.9) * 0.4, noise(0.9, 300, 3000, 0.4, 0.3) * 0.25), 0.25)
t = PUSH + 0.2
while t < DUR - 0.05:
    bpm = 78 + (132 - 78) * min(1, (t - PUSH) / (DUR - PUSH)); put(sfx, t, add(thud(68, 36, 0.11), noise(0.05, 40, 200, 0.004, 0.02) * 0.4), 0.5); put(sfx, t + 0.18, add(thud(60, 34, 0.09), noise(0.04, 40, 200, 0.004, 0.02) * 0.3), 0.32); t += 60 / bpm
for i in range(8):
    t0 = THINK + 2.0 * (1 - (1 - i / 8) ** 1.6); put(sfx, t0, add(noise(0.05, 2500, 9000, 0.001, 0.012), tone(900 + 60 * i, 0.05, 0.015) * 0.3), 0.16)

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
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,volume=-0.4dB,alimiter=limit=0.89', '-ar', '48000', '-ac', '2', 'audio/final_lufs.wav'], check=True)
print('ok')
