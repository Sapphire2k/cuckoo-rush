// English by default, with a plain Chinese version.

const en = {
  title: 'Cuckoo',
  subtitle: 'On the Dot',
  tagline: 'One morning, planned backward. Arrive on the dot.',
  how1: 'Each step is a slice of the clock. Finish it before the hand passes.',
  how2: 'Run over, and the steps after it get squeezed.',
  how3: 'The commute never shrinks. Only a faster ride helps.',
  start: 'Start {d}',
  sound: 'Sound',
  days: 'Monday|Tuesday|Wednesday|Thursday|Friday',
  dayLine: 'An ordinary Monday.|A little faster today.|Midweek. Five colors on the rack.|Almost Friday. Keep the rhythm.|Big meeting at 8:30. Don’t be late.',
  arriveBy: 'Arrive by',
  onTime: 'On time',
  spare: '{m} min spare',
  late: '{m} min late',
  wash: 'Wash up',
  breakfast: 'Breakfast',
  toilet: 'Bathroom',
  dress: 'Get dressed',
  commute: 'Commute',
  washHint: 'Tap the bubbles',
  breakfastHint: 'Turn the bowl, catch what flies out of the pan',
  toiletHint: 'Hold to pull, let go at the scissors',
  dressHint: 'Tap when the piece under ▼ matches the figure',
  commuteHint: 'Tap to switch lanes. Dodge cars, catch green lights.',
  delay: 'Delay +5′',
  next: 'Next →',
  delayed: 'Pushed back 5 min. The steps after it were squeezed.',
  noRoom: 'Pushed back 5 min. Nothing left to squeeze: you’ll be late.',
  overtime: 'Over time. The next steps are getting squeezed.',
  perfect: 'Perfect',
  done: 'Done',
  lateR: 'Ran over',
  rushed: 'Rushed',
  skipped: 'Skipped',
  rideTitle: 'How are you getting there?',
  rideSub: 'The commute can’t be squeezed. A faster ride costs points.',
  walk: 'Walk',
  bike: 'Bike',
  taxi: 'Taxi',
  rocket: 'Rocket',
  arriveAt: 'Arrive {t}',
  free: 'Free',
  points: 'Score',
  pts: '{n} pts',
  walking: 'Walking. You’ll make it.',
  bestCombo: 'Best combo',
  arrived: 'Arrived',
  onTheDot: 'On the dot!',
  early: 'You’re early!',
  lateTitle: '{m} min late',
  subDot: 'Right on time. The cuckoo approves.',
  subEarly: '{m} min to spare.',
  subLate: 'Start a little sooner tomorrow.',
  skippedNote: 'Skipped {n}: −1 ★ each',
  nextDay: 'Next day →',
  again: 'Try again',
  week: 'Back to the week',
  weekend: 'Weekend! You made it through the week.',
}

export type Key = keyof typeof en

const zh: Record<Key, string> = {
  title: '酷酷踩点',
  subtitle: 'Cuckoo · On the Dot',
  tagline: '从到达时间往回排的一个早晨。踩点到。',
  how1: '每个环节是表盘上的一段。指针走过之前做完它。',
  how2: '超时了，后面的环节会被压缩。',
  how3: '通勤不会被压缩，只能换更快的交通工具。',
  start: '开始{d}',
  sound: '声音',
  days: '周一|周二|周三|周四|周五',
  dayLine: '普通的周一。|今天快一点。|周三，衣架上有五种颜色。|快到周五了，稳住节奏。|8:30 有大会，别迟到。',
  arriveBy: '踩点时间',
  onTime: '准时',
  spare: '提前 {m} 分',
  late: '晚 {m} 分',
  wash: '梳洗',
  breakfast: '早餐',
  toilet: '如厕',
  dress: '换装',
  commute: '通勤',
  washHint: '点泡泡',
  breakfastHint: '转动碗，接住锅里飞出的早餐',
  toiletHint: '按住拉纸，到剪刀线松手',
  dressHint: '▼ 下的衣服和小人身上的一样就点',
  commuteHint: '点一下换道。躲开车，绿灯加速。',
  delay: '推迟 +5 分钟',
  next: '下一步 →',
  delayed: '已推迟 5 分钟，后面的环节已压缩',
  noRoom: '已推迟 5 分钟，已经压不动了，会晚到',
  overtime: '超时了，后面的环节正在被压缩',
  perfect: '完美',
  done: '完成',
  lateR: '超时',
  rushed: '赶完',
  skipped: '跳过',
  rideTitle: '怎么去？',
  rideSub: '通勤不能压缩。交通工具越快，花的分越多。',
  walk: '步行',
  bike: '骑车',
  taxi: '打车',
  rocket: '火箭',
  arriveAt: '{t} 到',
  free: '免费',
  points: '得分',
  pts: '{n} 分',
  walking: '步行就来得及。',
  bestCombo: '最高连击',
  arrived: '到达',
  onTheDot: '踩点成功！',
  early: '提前到了！',
  lateTitle: '晚到 {m} 分钟',
  subDot: '刚刚好。布谷鸟很满意。',
  subEarly: '还剩 {m} 分钟。',
  subLate: '明天早一点出发。',
  skippedNote: '跳过 {n} 个环节：每个扣 1 颗星',
  nextDay: '下一天 →',
  again: '再来一次',
  week: '回到这一周',
  weekend: '周末了！这一周你都撑过来了。',
}

export type Lang = 'en' | 'zh'
export let lang: Lang = (localStorage.getItem('dot:lang') as Lang) || 'en'

export function setLang(l: Lang) {
  lang = l
  localStorage.setItem('dot:lang', l)
  document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'
}

export function t(key: Key, vars: Record<string, string | number> = {}): string {
  const s = (lang === 'zh' ? zh : en)[key]
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))
}

/** One entry of a "|" list, such as a day name. */
export const pick = (key: Key, i: number) => t(key).split('|')[i] ?? ''

/** Game minute (0 = 8:30) as a wall-clock time. */
export function clock(m: number): string {
  const v = Math.round(510 + m)
  const h = Math.floor(v / 60)
  return `${h}:${String(((v % 60) + 60) % 60).padStart(2, '0')}`
}
