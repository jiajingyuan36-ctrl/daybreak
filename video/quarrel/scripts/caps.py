# 字幕切分：每句按标点切短句，再用配音里的停顿（silencedetect）对上每个短句的起止；对不上时按字数分。
# 超过 14 个字的短句再对半切。输出 caps.js：CAPS（字幕）和 CH（每句每个短句的起止，给画面和音效对点）。
import json, re, subprocess
nar = json.load(open('narration.json')); HL = ['楼梯上的机智', '前额叶', '杏仁核', '愣住', '吼回去', '明显做得更差', '好点子', '愤怒', '等一下', '我有点上头', '等我一下', '狄德罗']
def speech(f):
    o = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=n=-38dB:d=0.09', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', o)]; e = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', o)]
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
    segs, cur = [], 0.0
    for a, b in zip(s, e + [d] * (len(s) - len(e))):
        if a - cur > 0.05: segs.append([cur, a])
        cur = b
    if d - cur > 0.05: segs.append([cur, d])
    return segs
def split_long(c):
    if len(c) <= 14: return [c]
    k = len(c) // 2
    for off in range(0, 5):
        for j in (k + off, k - off):
            if 0 < j < len(c) and c[j - 1] in '的了查是到和人说': return [c[:j], c[j:]]
    return [c[:k], c[k:]]
caps, CH = [], []
for L in nar['lines']:
    text = L['text'].replace('|', '，')
    chunks = [c for c in re.split(r'[，。？：]', text) if c.strip()]
    segs = speech(L['file'])
    while len(segs) > len(chunks):  # 多出来的停顿：合并间隔最短的两段
        k = min(range(len(segs) - 1), key=lambda i: segs[i + 1][0] - segs[i][1]); segs[k:k + 2] = [[segs[k][0], segs[k + 1][1]]]
    if len(segs) != len(chunks):  # 停顿数对不上：把相邻的语音段合并，或者按字数分
        tot = sum(len(c) for c in chunks); d = segs[-1][1]; st = segs[0][0]; acc = 0; segs = []
        for c in chunks: a = st + (d - st) * acc / tot; acc += len(c); segs.append([a, st + (d - st) * acc / tot])
    row = []
    for c, (a, b) in zip(chunks, segs):
        parts = split_long(c.strip()); n = sum(len(p) for p in parts); x = a
        for p in parts:
            y = x + (b - a) * len(p) / n; row.append({'t0': round(L['t0'] + x, 3), 't1': round(L['t0'] + y, 3), 'text': p}); x = y
    CH.append(row)
flat = [c for r in CH for c in r]
for i, c in enumerate(flat):
    nxt = flat[i + 1]['t0'] if i + 1 < len(flat) else c['t1'] + 1.5
    t = c['text']
    for h in HL: t = t.replace(h, '{' + h + '}') if '{' not in t else t
    caps.append({'t0': round(c['t0'] - 0.06, 3), 't1': round(min(nxt - 0.04, c['t1'] + 0.9), 3), 'text': t})
open('caps.js', 'w').write('// 由 scripts/caps.py 生成：字幕短句和每句的短句起止。不要手改。\nexport const CAPS = ' + json.dumps(caps, ensure_ascii=False) + ';\nexport const CH = ' + json.dumps(CH, ensure_ascii=False) + ';\n')
json.dump({'CAPS': caps, 'CH': CH}, open('audio/caps.json', 'w'), ensure_ascii=False)
for r in CH: print(' | '.join(f"{c['text']}@{c['t0']:.2f}" for c in r))
