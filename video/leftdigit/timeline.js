// 第三期前 10 秒：事件表（秒）。短句起止由配音停顿切出来（ffmpeg silencedetect，见 README 注释），口播整句时间来自 vo.js。
import { VO } from './vo.js';
export const DUR = VO.DUR;
const L = VO.lines;
export const T = {
  carry: 1.92,            // 「跳」≈2.02：十分位 9→0，整数位开始进位
  land: 2.2,              // 万位 7→8 落定（最后一格），网点冲击环
  pull: L[0].t0 + 2.41,   // 「表上多跳了 1 英里」说完，开始拉远
  price: L[0].t0 + 2.76,  // 「就便宜了一千多块」
  cutB: L[1].t0 - 0.2,    // 硬切到大数字
  n1: L[1].t0 - 0.36,      // 「79999 英里」
  n2: L[1].t0 + 2.3,     // 「80000 英里」
  car: L[1].t0 + 3.5,     // 「车还是那辆车」
  lines: L[1].t0 + 3.85,
};
// 字幕：{词} = 粉色强调
const a = L[0].t0, b = L[1].t0;
export const CAPS = [
  { t0: a + 0.15, t1: a + 1.2, text: '一辆二手车' },
  { t0: a + 1.25, t1: a + 2.6, text: '表上多跳了 {1 英里}' },
  { t0: a + 2.72, t1: a + 4.05, text: '就便宜了{一千多块}' },
  { t0: b + 0.15, t1: b + 2.2, text: '79999 英里' },
  { t0: b + 2.3, t1: b + 3.4, text: '80000 英里' },
  { t0: b + 3.45, t1: DUR - 0.05, text: '车还是那辆车' },
];
