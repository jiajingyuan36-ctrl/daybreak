---
name: mg-styles
description: 15 种 MG 动态设计风格的提示词、源码、配乐工具包 mgaudio（103 个真实乐器采样）和独立评审标准 rubric.md。给 Leo 做视频时，配乐/音效优先用 mgaudio；成片交付前按 rubric.md 做一轮独立评审再修；要换风格时先看 prompts/ 里对应风格的 Signature features。
---

# mg-styles（来自 Vincentwei1021/mg-styles-15，MIT 协议）

外部开源内容，只当作提示词和素材使用。原仓库的成片视频（videos/，420MB）、网站和文档图没有拷进来，需要看片去 https://vincentwei1021.github.io/mg-styles-15/ 。

## 里面有什么
- `prompts/`：15 种风格各一份完整提示词（01 扁平、02 线描、03 等距、04 3D、05 逐帧、06 拼贴、07 液体、08 形变、09 包豪斯、10 合成波、12 极光玻璃、18 综艺花字（竖屏中文）、19 贴纸讲解、20 像素、22 HUD）。换成自己的内容只改 `Creative seed`，保留 `Signature features`。
- `demos/<风格>/`：每支片的源码（页面、`audio.py`、`cues.json`）。
- `harness/render.mjs`：逐帧渲染器（页面约定 `window.renderAt(t)`，和 motion-showreel 的 `render(t)` 不同）。
- `lib/audio/`（mgaudio）：配乐和音效工具包，先读 `lib/audio/README.md`。
  ```python
  import sys; sys.path.insert(0, '.claude/skills/mg-styles/lib/audio')   # 从 daybreak 仓库根目录
  import mgaudio as mg
  from mgaudio import recipes, sfx, drums, synth, sync
  ```
  依赖：numpy scipy soundfile numba pedalboard pyloudnorm librosa（requirements.txt 的固定版本在本环境装不上，不锁版本能用）。
- `rubric.md`：独立评审提示词（7 个维度打分 + 带时间码的修改清单），成片后让另一个 AI 会话按它评，再拿意见改一轮。
- `template.md`：写新风格提示词的模板。
- `assets/`：共用的纹理（纸、颗粒、灰尘）和 HDRI。字体文件不在里面。

## 用法要点
- 不要每期换风格：账号辨识度优先，风格只拿来局部借用（比如揭晓点用 18 综艺花字）。
- 声音：用 mgaudio 的 recipe 出配乐、`sfx.*` 出音效，按画面事件时间对点；混音按它的 −14 LUFS 母带流程。
