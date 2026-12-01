# 第四期前 10 秒的声音：numpy 合成，和口播混成 audio/final.wav，再补到 -14 LUFS（audio/final_lufs.wav）。
# 声音调色板：像素层是 8-bit 方波和拳脚；故障层是比特粉碎的数字噪声；全息层是正弦扫频和轻提示音；电影层是切黑后的静、开灯、低频长音和片名的重低音。
import json, wave, subprocess
import numpy as np
SR = 48000
T = json.load(open('timeline.json')); NARJ = json.load(open('narration.json')); DUR = NARJ['DUR']; NAR = NARJ['lines']; CH = json.load(open('audio/caps.json'))['CH']
ck = lambda i, k: CH[i][k]['t0']; LN = lambda i: NAR[i]['t0']
S1 = 10.6; S2 = LN(4) - 0.25; S3 = LN(5) - 0.3; S4 = LN(7) - 0.3; S5 = LN(8) - 0.35; S6 = LN(11) - 0.3; S7 = LN(12) - 0.3; S8 = LN(13) - 0.3; S9 = LN(15) - 0.3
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

PUNCH, DIALOG, CRASH, SCAN, R2, RELIGHT, SHRINK, POWER, HITS, KO, CUT, LIGHT, TITLE = [T[k] for k in ['PUNCH', 'DIALOG', 'CRASH', 'SCAN', 'R2', 'RELIGHT', 'SHRINK', 'POWER', 'HITS', 'KO', 'CUT', 'LIGHT', 'TITLE']]

# ── 像素层 ──
put(sfx, 0.18, add(sq(523, 0.08, 0.05), np.pad(sq(784, 0.12, 0.08), (int(0.08 * SR), 0))), 0.16)          # ROUND 1
for k in range(6): put(sfx, 0.42 + k * 0.13, sq(196 - k * 6, 0.05, 0.03, duty=0.25), 0.12)                 # 对方的字蹦出来
put(sfx, PUNCH - 0.07, noise(0.08, 2000, 8000, 0.05, 0.03), 0.25)                                         # 出拳风
put(sfx, PUNCH, punch(1.0, 1.6), 1.0); put(sfx, PUNCH, thud(60, 30, 0.4), 0.7)
put(sfx, PUNCH + 0.05, sweep(900, 120, 0.55, 'sq'), 0.07)                                                  # 血条掉
put(sfx, DIALOG, sq(660, 0.04, 0.03), 0.1)
for k, dt in enumerate([0.14, 0.42, 0.62]): put(sfx, DIALOG + dt, sq(440 - 40 * k, 0.04, 0.025, duty=0.25), 0.1)
# ── 故障层：断线 ──
put(sfx, CRASH, glitch(0.38, 3), 0.45); put(sfx, CRASH + 0.02, sweep(800, 60, 0.6), 0.25)
put(sfx, CRASH + 0.13, sq(110, 0.32, None, 0.002), 0.13)                                                   # 无响应：错误蜂鸣
# ── 全息层 ──
put(sfx, SCAN, sweep(220, 1400, 0.65), 0.12); put(sfx, SCAN, noise(0.65, 3000, 12000, 0.3, 0.4), 0.05)
for dt in (0.35, 0.55): put(sfx, SCAN + dt, tone(1760, 0.12, 0.05), 0.07)
for k in range(5): put(sfx, SCAN + 0.3 + k * 0.28, add(thud(60, 40, 0.08), noise(0.05, 40, 200, 0.004, 0.02) * 0.4), 0.35)   # 杏仁核：心跳
# ── 转场：故障 → 第二回合 ──
put(sfx, R2 - 0.05, glitch(0.3, 9), 0.4)
put(sfx, RELIGHT, bell(1046.5, 2.0, 0.9, 1.4), 0.14); put(sfx, RELIGHT + 0.06, bell(1568, 2.0, 0.7, 1.0), 0.08)   # 前额叶上线
put(sfx, SHRINK, sweep(1200, 400, 0.3), 0.06)
put(sfx, R2 + 0.43, bell(660, 2.76, 1.6, 3.0), 0.26)                                                       # 拳台的铃
rain_n = int((CUT - R2 - 0.1) * SR); rain = bp(rng.standard_normal(rain_n), 1200, 6500) * 0.3 + bp(rng.standard_normal(rain_n), 300, 1500) * 0.12
rain *= np.clip(np.arange(rain_n) / (0.25 * SR), 0, 1) * np.clip((rain_n - np.arange(rain_n)) / (0.02 * SR), 0, 1); put(bed, R2 + 0.1, rain, 0.55)
for k, f in enumerate([523, 659, 784, 1046]): put(sfx, POWER + k * 0.07, sq(f, 0.09, 0.06, duty=0.25), 0.1)   # 蓄力
for k in range(8): put(sfx, POWER + 0.05 + k * 0.06, sq(880 + k * 60, 0.03, 0.02), 0.05)                   # 血条回满
# 连招
for i, h in enumerate(HITS): put(sfx, h - 0.04, noise(0.05, 2500, 9000, 0.02, 0.02), 0.2); put(sfx, h, punch(1.0 + 0.12 * i, 1.0), 0.75)
put(sfx, KO, punch(0.8, 2.2), 1.0); put(sfx, KO, thud(55, 26, 0.9), 0.9); put(sfx, KO + 0.02, noise(1.2, 200, 6000, 0.002, 0.35), 0.25)
put(sfx, KO + 0.12, add(sq(392, 0.12, 0.1), np.pad(sq(523, 0.12, 0.1), (int(0.1 * SR), 0)), np.pad(sq(784, 0.3, 0.25), (int(0.2 * SR), 0))), 0.14)   # 胜利三音
# 第二回合的 8-bit 低音（150 bpm 八分音符）
beat = 60 / 150 / 2; t0 = R2 + 0.43; notes = [55, 55, 82.4, 55, 65.4, 55, 82.4, 98]
k = 0
while t0 + k * beat < KO - 0.05:
    put(bed, t0 + k * beat, add(sq(notes[k % 8], beat * 0.9, beat * 0.6, duty=0.5) * 0.5, sq(notes[k % 8] * 2, beat * 0.5, beat * 0.3, duty=0.125) * 0.2), 0.32); k += 1
for k in range(int((CUT - KO) / beat)): pass
# ── 切到楼梯前：故障一下，然后静 ──
put(sfx, CUT - 0.12, glitch(0.12, 21), 0.4)
# ── 电影层 ──
put(sfx, LIGHT, add(noise(0.02, 1500, 8000, 0.0005, 0.004), tone(2600, 0.03, 0.005) * 0.3), 0.5)           # 开灯
put(sfx, LIGHT + 0.1, noise(0.03, 1500, 8000, 0.0005, 0.004), 0.25)
hum_n = int((S1 + 0.6 - LIGHT) * SR); th = np.arange(hum_n) / SR
hum = (np.sin(2 * np.pi * 120 * th) * 0.25 + np.sin(2 * np.pi * 240 * th) * 0.08) * np.clip(th / 0.2, 0, 1); put(bed, LIGHT + 0.16, hum, 0.05)
drone = (np.sin(2 * np.pi * 55 * th) * 0.6 + np.sin(2 * np.pi * 82.4 * th) * 0.3 + np.sin(2 * np.pi * 110.2 * th + 0.4 * np.sin(2 * np.pi * 0.3 * th)) * 0.2) * np.clip(th / 1.4, 0, 1) * np.clip((hum_n - np.arange(hum_n)) / (0.4 * SR), 0, 1)
put(bed, LIGHT, drone, 0.5)
put(sfx, TITLE, thud(48, 24, 1.6), 1.0); put(sfx, TITLE, noise(2.0, 60, 400, 0.01, 0.8), 0.25); put(sfx, TITLE + 0.03, glitch(0.08, 33), 0.15)
put(sfx, TITLE + 0.05, bell(440, 2.0, 2.0, 0.8), 0.1); put(sfx, TITLE + 0.05, bell(659.3, 2.0, 2.0, 0.6), 0.06)
# 开头的屋子底噪
th0 = np.arange(int(CUT * SR)) / SR; room = (np.sin(2 * np.pi * 50 * th0) * 0.3 + bp(rng.standard_normal(len(th0)), 80, 600) * 0.2) * np.clip(th0 / 0.3, 0, 1) * np.clip((CUT - 0.1 - th0) / 0.05, 0, 1); put(bed, 0, room, 0.18)


# ════ 10.6 秒以后 ════
def bed_seg(t0, t1, sig, g, fi=0.3, fo=0.4):
    n = int((t1 - t0) * SR); x = sig(np.arange(n) / SR); e = np.clip(np.arange(n) / (fi * SR), 0, 1) * np.clip((n - np.arange(n)) / (fo * SR), 0, 1); put(bed, t0, x * e, g)
def pop(f=900): return add(tone(f, 0.08, 0.03), tone(f * 1.5, 0.06, 0.02) * 0.4)
def footstep(p=1.0): return add(thud(90 * p, 50, 0.05), noise(0.04, 400, 3000, 0.001, 0.01) * 0.4)
# 晚宴：方波“羽管键琴”琶音（D 小调），烛火噼啪
arp = [293.7, 349.2, 440.0, 587.3, 440.0, 349.2, 261.6, 329.6, 392.0, 523.3, 392.0, 329.6]
hitT = ck(3, 2) - 0.05; walkT = ck(3, 3) - 0.1; downT = ck(3, 4)
tt = S1 + 0.2; k = 0
while tt < hitT - 0.05: put(bed, tt, sq(arp[k % 12], 0.13, 0.09, duty=0.125), 0.10); tt += 0.14; k += 1
for i in range(40): put(bed, S1 + 0.2 + i * 0.2 + rng.uniform(0, 0.15), noise(0.01, 2000, 9000, 0.0005, 0.003), 0.05)
put(sfx, hitT - 0.5, add(*[np.pad(sq(330 - 20 * j, 0.04, 0.03, duty=0.25), (int(j * 0.08 * SR), 0)) for j in range(5)]), 0.08)
put(sfx, hitT, punch(1.0, 1.2), 0.8); put(sfx, hitT + 0.05, sweep(900, 140, 0.45, 'sq'), 0.05)
put(sfx, hitT + 0.1, add(sq(392, 0.3, 0.2, duty=0.125), np.pad(sq(370, 0.5, 0.35, duty=0.125), (int(0.3 * SR), 0))), 0.07)   # 噎住：拍子停下，两个往下的音
put(sfx, walkT + 0.25, sweep(300, 120, 1.1), 0.05)
for st in range(13): put(sfx, walkT + 0.6 + (downT + 0.05 - walkT - 0.6) * st / 13, footstep(1.0 - st * 0.02), 0.28)
put(sfx, downT, bell(1318.5, 2.0, 0.8, 1.2), 0.18); put(sfx, downT, sq(1046, 0.08, 0.06), 0.08); put(sfx, downT + 0.08, sq(1568, 0.12, 0.09), 0.08)
# 回到你：嘴笨被划掉 → 钻进脑子
strike = ck(4, 0) + 0.55; put(sfx, strike, add(noise(0.12, 800, 5000, 0.001, 0.05), sq(140, 0.15, 0.1)), 0.18)
put(sfx, S3 - 0.6, sweep(200, 1800, 0.62), 0.12); put(sfx, S3 - 0.15, glitch(0.18, 41), 0.35)
# 脑子里：低频脉冲铺底 + 心跳 + 激素冲上来 + 前额叶掉线 + 警报 + 菜单
bed_seg(S3, S4 + 0.3, lambda x: np.sin(2 * np.pi * 55 * x) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * x)) + np.sin(2 * np.pi * 82.4 * x) * 0.25, 0.22)
for tb in (ck(5, 0), ck(5, 0) + 0.24, ck(5, 0) + 1.0, ck(5, 0) + 1.24, ck(5, 1) + 0.5, ck(5, 1) + 0.74): put(sfx, tb, add(thud(70, 38, 0.12), noise(0.06, 40, 200, 0.004, 0.03) * 0.4), 0.55)
h0 = ck(5, 1) - 0.1; n = int(1.6 * SR); th = np.arange(n) / SR; rush = bp(rng.standard_normal(n), 300, 5000) * (th / 1.6) ** 1.5 * np.clip((1.6 - th) / 0.15, 0, 1); put(sfx, h0, rush, 0.12)
put(sfx, ck(5, 2) - 0.1, glitch(0.4, 43), 0.35); put(sfx, ck(5, 2) - 0.05, sweep(700, 50, 0.7), 0.22)
for j in range(3): put(sfx, ck(5, 3) + j * 0.35, sq(220 - j * 30, 0.07, 0.05), 0.09)
for j in range(6): put(sfx, ck(6, 0) + j * 0.25, sq(880 if j % 2 == 0 else 660, 0.22, None, 0.003, 0.5), 0.045)
put(sfx, ck(6, 1) - 0.1, sq(660, 0.05, 0.03), 0.1); put(sfx, ck(6, 2) - 0.05, sq(990, 0.05, 0.03), 0.1); put(sfx, ck(6, 3) - 0.05, add(sq(990, 0.05, 0.03), thud(120, 50, 0.12)), 0.16)
# 当众演讲 + 心算：聚光灯嗡声、每个数字一下、卡片、柱子、往下掉
bed_seg(S4, ck(7, 1) - 0.1, lambda x: np.sin(2 * np.pi * 100 * x) * 0.2 + bp(rng.standard_normal(len(x)), 150, 900) * 0.4, 0.12)
put(sfx, S4 + 0.05, add(noise(0.03, 1500, 7000, 0.0005, 0.005), thud(100, 60, 0.05)), 0.3)
for j in range(5): put(sfx, ck(7, 0) + j * 0.45, sq(523 + j * 20, 0.04, 0.03, duty=0.25), 0.07)
nb = ck(7, 1) - 0.2
bed_seg(nb - 0.1, S5 + 0.2, lambda x: np.sin(2 * np.pi * 60 * x) * 0.15 + np.sin(2 * np.pi * 90 * x) * 0.1 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * x)), 0.25)
for j in range(6): put(sfx, nb + j * 0.34, add(sq(784, 0.04, 0.03), noise(0.02, 2000, 8000, 0.0005, 0.004) * 0.5), 0.09)
chart = max(ck(7, 2) - 0.15, nb + 1.5); put(sfx, chart + 0.1, sweep(200, 800, 0.5, 'sq'), 0.035)
drop = max(ck(7, 3) - 0.05, chart + 0.8); put(sfx, drop, sweep(600, 150, 0.5, 'sq'), 0.06); put(sfx, drop, thud(90, 40, 0.2), 0.4)
# 洗澡：雨声、前额叶上线、念头泡泡、灵光一现、那句话
rn = int((S6 - S5) * SR); rain2 = bp(rng.standard_normal(rn), 1200, 6500) * 0.3 + bp(rng.standard_normal(rn), 300, 1500) * 0.12
rain2 *= np.clip(np.arange(rn) / (0.4 * SR), 0, 1) * np.clip((rn - np.arange(rn)) / (0.1 * SR), 0, 1); put(bed, S5, rain2, 0.5)
put(sfx, ck(8, 2) - 0.1, bell(1046.5, 2.0, 0.9, 1.4), 0.15); put(sfx, ck(8, 2) - 0.04, bell(1568, 2.0, 0.7, 1.0), 0.08)
wander = ck(9, 0)
for j in range(7): put(sfx, wander + j * 0.55, pop(600 + 80 * (j % 4)), 0.1)
idea = ck(9, 3) + 0.2; put(sfx, idea, bell(1760, 2.0, 0.8, 1.0), 0.14); put(sfx, idea, sq(1318, 0.1, 0.08, duty=0.25), 0.07)
line = ck(10, 0) - 0.1
for j, f in enumerate([523, 659, 784, 1046]): put(sfx, line + j * 0.06, sq(f, 0.08, 0.06, duty=0.25), 0.08)
# 那吵的时候怎么办 → ROUND 3
put(sfx, S6 - 0.12, glitch(0.16, 47), 0.35); put(sfx, ck(11, 0), bell(660, 2.76, 1.6, 3.0), 0.24); put(sfx, ck(11, 0) + 0.35, sweep(300, 600, 0.25, 'sq'), 0.05)
# 实验室：扫描、两个词、选中、杏仁核降下来
put(sfx, S7 - 0.1, glitch(0.12, 51), 0.3)
bed_seg(S7, S8, lambda x: np.sin(2 * np.pi * 60 * x) * 0.15 + np.sin(2 * np.pi * 2093 * x) * 0.01, 0.2)
put(sfx, S7 + 0.15, sweep(300, 1600, 0.5), 0.09)
pick = ck(12, 2) - 0.1; put(sfx, pick, sq(660, 0.05, 0.03), 0.08); put(sfx, pick + 0.12, sq(660, 0.05, 0.03), 0.08)
chosen = ck(12, 3) - 0.08; put(sfx, chosen, add(sq(988, 0.06, 0.04), np.pad(sq(1318, 0.1, 0.07), (int(0.06 * SR), 0))), 0.1)
calm = ck(12, 4) - 0.1; put(sfx, calm, sweep(500, 220, 0.9), 0.1)
# 第三回合：暂停
pause = ck(13, 2) - 0.08
bed_seg(S8, pause, lambda x: np.sin(2 * np.pi * 50 * x) * 0.3 + bp(rng.standard_normal(len(x)), 80, 600) * 0.2, 0.16, 0.1, 0.05)
for j in range(6): put(sfx, S8 + 0.1 + j * 0.1, sq(196 - j * 6, 0.05, 0.03, duty=0.25), 0.11)
put(sfx, pause - 0.25, sweep(2000, 200, 0.3), 0.06); put(sfx, pause, add(thud(80, 30, 0.6), noise(0.5, 200, 4000, 0.002, 0.15) * 0.5), 0.5); put(sfx, pause + 0.05, sq(1046, 0.1, 0.08, duty=0.25), 0.08)
bed_seg(pause, S9, lambda x: np.sin(2 * np.pi * 110 * x) * 0.15 + np.sin(2 * np.pi * 164.8 * x) * 0.1, 0.25, 0.4, 0.3)
honest = ck(14, 0) - 0.1; put(sfx, honest, add(thud(140, 60, 0.07), noise(0.1, 300, 3500, 0.001, 0.03) * 0.6), 0.55)
load = ck(14, 1) - 0.1; ok = ck(14, 2) + 0.2
for j in range(10): put(sfx, load + (ok - load) * j / 10, sq(440 + j * 60, 0.04, 0.03), 0.05)
put(sfx, ok, bell(1046.5, 2.0, 0.9, 1.4), 0.16); put(sfx, ok + 0.06, bell(1568, 2.0, 0.7, 1.0), 0.09)
# 结尾：楼梯、门口的光、Leo、等我一下
put(sfx, S9 - 0.12, glitch(0.14, 53), 0.3)
bed_seg(S9, DUR, lambda x: (np.sin(2 * np.pi * 55 * x) * 0.6 + np.sin(2 * np.pi * 82.4 * x) * 0.3 + np.sin(2 * np.pi * 110.2 * x + 0.4 * np.sin(2 * np.pi * 0.3 * x)) * 0.2), 0.5, 0.6, 0.6)
put(sfx, LN(15) - 0.1, bell(659.3, 2.0, 1.6, 0.8), 0.1)
put(sfx, ck(16, 2) - 0.15, thud(48, 24, 1.6), 0.9); put(sfx, ck(16, 2) - 0.1, bell(440, 2.0, 2.0, 0.8), 0.1); put(sfx, ck(16, 2) - 0.05, bell(659.3, 2.0, 2.0, 0.6), 0.06)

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
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.6dB,alimiter=limit=0.89', '-ar', '48000', '-ac', '2', 'audio/final_lufs.wav'], check=True)
print('ok')
