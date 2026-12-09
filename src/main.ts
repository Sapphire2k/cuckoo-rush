// Boot: one canvas for the clock, a few DOM cards around it, one loop.

import './style.css'
import { Game } from './core/game'
import { drawRing } from './render/ring'
import { fx } from './render/fx'
import { birdSVG, type Mood } from './render/bird'
import { sfx } from './audio/synth'
import { t, pick, clock, lang, setLang } from './i18n'
import { drawHud, resetHud, toast } from './ui/hud'
import { hide, showTitle, showRide, showEnd } from './ui/screens'
import { saveStars } from './ui/save'
import { report, guardTouch } from './ui/guard'

const cv = document.getElementById('cv') as HTMLCanvasElement
const g = cv.getContext('2d')!
const stage = document.getElementById('stage')!
const perch = document.getElementById('perch')!
let W = 0
let H = 0
let R = 0
let dpr = 1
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
    fx.say(0, -0.1, `${label}  +${pts}`, good ? '#fff3d6' : '#ff9fb2')
    perch.classList.remove('pop')
    void perch.offsetWidth
    perch.classList.add('pop')
  },
  overtime: () => toast(t('overtime')),
  toast: (k) => toast(t(k)),
})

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
  const r = stage.getBoundingClientRect()
  dpr = Math.min(2, window.devicePixelRatio || 1)
  W = r.width
  H = r.height
  cv.width = Math.round(W * dpr)
  cv.height = Math.round(H * dpr)
  R = Math.min(W * 0.43, H * 0.4)
  const size = R * 0.62
  Object.assign(perch.style, { width: `${size}px`, height: `${size}px`, left: `${W / 2 - size / 2}px`, top: `${H / 2 - R - size * 0.78}px` })
}

function setMood() {
  const want: Mood =
    game.phase === 'title' ? 'sleepy' : performance.now() < happyUntil ? 'happy' : game.overtime || game.arrival > 0.5 ? 'urgent' : 'calm'
  if (want === mood) return
  mood = want
  perch.innerHTML = birdSVG(want)
}

function draw(time: number) {
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, W, H)
  const [sx, sy] = fx.offset()
  const cx = W / 2 + sx
  const cy = H / 2 + sy
  g.save()
  g.translate(cx, cy)
  drawRing(g, game, R, time)
  const inner = R * 0.86
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, inner)
  glow.addColorStop(0, 'rgba(60,32,92,0.55)')
  glow.addColorStop(1, 'rgba(24,12,40,0.2)')
  g.fillStyle = glow
  g.beginPath()
  g.arc(0, 0, inner, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = 'rgba(255,243,214,0.07)'
  g.lineWidth = 1
  g.stroke()
  g.clip()
  if (game.phase === 'intro') {
    g.fillStyle = '#fff3d6'
    g.textAlign = 'center'
    g.font = `800 ${Math.round(R * 0.2)}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`
    g.fillText(pick('days', game.day), 0, -R * 0.02)
    g.font = `600 ${Math.round(R * 0.085)}px ui-rounded, "SF Pro Rounded", system-ui, sans-serif`
    g.fillStyle = 'rgba(255,243,214,0.6)'
    g.fillText(`${t('arriveBy')} ${clock(0)}`, 0, R * 0.16)
  }
  g.scale(inner, inner)
  if (game.mini && (game.phase === 'play' || game.phase === 'ride')) game.mini.draw(g, 1 / inner, time)
  fx.drawSparks(g)
  g.restore()
  fx.drawWords(g, cx, cy, inner)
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
    draw(now / 1000)
    if (game.phase !== 'title') drawHud(game)
    setMood()
  } catch (err) {
    if (!shown) report(err)
    shown = true
  }
}

guardTouch(stage)

// Input: everything inside the stage goes to the step's mini-game, in disc units.
function disc(e: PointerEvent): [number, number] {
  const r = cv.getBoundingClientRect()
  const inner = R * 0.86
  return [(e.clientX - r.left - W / 2) / inner, (e.clientY - r.top - H / 2) / inner]
}
let down = false
stage.addEventListener('pointerdown', (e) => {
  e.preventDefault()
  sfx.unlock()
  down = true
  stage.setPointerCapture(e.pointerId)
  if (game.phase === 'play') game.mini?.down?.(...disc(e))
})
stage.addEventListener('pointermove', (e) => {
  if (game.phase === 'play' && (down || e.pointerType === 'mouse')) game.mini?.move?.(...disc(e))
})
const lift = (e: PointerEvent) => {
  down = false
  if (game.phase === 'play') game.mini?.up?.(...disc(e))
}
stage.addEventListener('pointerup', lift)
stage.addEventListener('pointercancel', lift)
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

if (import.meta.env.DEV) Object.assign(window, { __game: game })
sfx.muted = localStorage.getItem('dot:muted') === '1'
setLang(lang)
resize()
title(0)
requestAnimationFrame(frame)
