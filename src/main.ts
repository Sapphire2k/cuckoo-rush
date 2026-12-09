// Boot: one canvas for the clock and the rooms, a few DOM cards around it, one loop.

import './style.css'
import { Game } from './core/game'
import { streak } from './core/streak'
import { Stage } from './render/stage'
import { fx } from './render/fx'
import { birdSVG, type Mood } from './render/bird'
import { sfx } from './audio/synth'
import { surprise } from './games/surprise'
import { t, lang, setLang } from './i18n'
import { drawHud, resetHud, toast } from './ui/hud'
import { hide, showTitle, showRide, showEnd } from './ui/screens'
import { saveStars } from './ui/save'
import { report, guardTouch } from './ui/guard'

const cv = document.getElementById('cv') as HTMLCanvasElement
const stageEl = document.getElementById('stage')!
const perch = document.getElementById('perch')!
const stage = new Stage(cv, cv.getContext('2d')!)
let happyUntil = 0
let mood: Mood | '' = ''

const game = new Game({
  phase(p) {
    if (p === 'ride') showRide(game, (r) => game.chooseRide(r))
    else if (p === 'end') {
      saveStars(game.day, game.ending!.stars)
      setTimeout(() => showEnd(game, { next: () => play(game.day + 1), again: () => play(game.day), week: () => title(game.day) }), 1100)
    } else if (p !== 'title') hide()
  },
  stepDone(s, pts) {
    const good = s.result === 'perfect' || s.result === 'done'
    if (good) happyUntil = performance.now() + 1100
    const label = s.result === 'perfect' ? t('perfect') : s.result === 'late' ? t('lateR') : s.result === 'skipped' ? t('skipped') : s.result === 'rushed' ? t('rushed') : t('done')
    fx.say(0, 0, `${label}  +${pts}`, good ? '#fff3d6' : '#ff9fb2')
    perch.classList.remove('pop')
    void perch.offsetWidth
    perch.classList.add('pop')
  },
  overtime: () => toast(t('overtime')),
  toast: (k) => toast(t(k)),
})
streak.onFlow = () => {
  happyUntil = performance.now() + 900
  toast(t('flowToast'))
}

function title(day = 0) {
  game.phase = 'title'
  hide()
  showTitle(day, {
    play,
    muted: sfx.muted,
    lang() {
      setLang(lang === 'zh' ? 'en' : 'zh')
      resetHud()
      title(day)
    },
    sound() {
      sfx.muted = !sfx.muted
      localStorage.setItem('dot:muted', sfx.muted ? '1' : '')
      title(day)
    },
  })
}

function play(day: number) {
  sfx.unlock()
  resetHud()
  game.begin(day)
}

function resize() {
  const r = stageEl.getBoundingClientRect()
  stage.resize(r.width, r.height)
}

let perchKey = ''
function placePerch() {
  const s = stage.perch
  const key = `${Math.round(s)}:${Math.round(stage.cx)}:${Math.round(stage.cy)}`
  if (key === perchKey) return
  perchKey = key
  Object.assign(perch.style, { width: `${s}px`, height: `${s}px`, left: `${stage.cx - s / 2}px`, top: `${stage.cy - stage.R - s * 0.78}px` })
}

function setMood() {
  const want: Mood =
    game.phase === 'title' ? 'sleepy' : performance.now() < happyUntil ? 'happy' : game.overtime || game.arrival > 0.5 ? 'urgent' : 'calm'
  if (want === mood) return
  mood = want
  perch.innerHTML = birdSVG(want)
}

let lastT = performance.now()
// The next frame is booked first, so one bad frame can never freeze the game.
let shown = false
function frame(now: number) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.05, (now - lastT) / 1000)
  lastT = now
  try {
    game.update(dt)
    fx.update(dt)
    stage.draw(game, now / 1000)
    placePerch()
    if (game.phase !== 'title') drawHud(game)
    setMood()
  } catch (err) {
    if (!shown) report(err)
    shown = true
  }
}

guardTouch(stageEl)

// Input: everything inside the stage goes to the surprise first, then to the step, in scene units.
function at(e: PointerEvent): [number, number] {
  const r = cv.getBoundingClientRect()
  return stage.toScene(e.clientX - r.left, e.clientY - r.top)
}
let down = false
stageEl.addEventListener('pointerdown', (e) => {
  e.preventDefault()
  sfx.unlock()
  down = true
  stageEl.setPointerCapture(e.pointerId)
  if (game.phase !== 'play') return
  const p = at(e)
  if (!surprise.tap(...p)) game.mini?.down?.(...p)
})
stageEl.addEventListener('pointermove', (e) => {
  if (game.phase === 'play' && (down || e.pointerType === 'mouse')) game.mini?.move?.(...at(e))
})
const lift = (e: PointerEvent) => {
  down = false
  if (game.phase === 'play') game.mini?.up?.(...at(e))
}
stageEl.addEventListener('pointerup', lift)
stageEl.addEventListener('pointercancel', lift)
document.getElementById('b-delay')!.onclick = () => game.delay()
document.getElementById('b-next')!.onclick = () => game.next()
addEventListener('keydown', (e) => {
  if (e.repeat || game.phase !== 'play') return
  if (e.key === 'd' || e.key === 'D') game.delay()
  else if (e.key === 'Enter' || e.key === 'n') game.next()
  else game.mini?.key?.(e.key, true)
  if (e.key === ' ') e.preventDefault()
})
addEventListener('keyup', (e) => game.phase === 'play' && game.mini?.key?.(e.key, false))
addEventListener('resize', resize)

if (import.meta.env.DEV) Object.assign(window, { __game: game, __streak: streak, __surprise: surprise })
sfx.muted = localStorage.getItem('dot:muted') === '1'
setLang(lang)
resize()
title(0)
requestAnimationFrame(frame)
