// The cards over the clock: the week (title), the ride choice, and the arrival.

import { t, pick, clock, lang, type Key } from '../i18n'
import { birdSVG } from '../render/bird'
import { COLORS } from '../games/types'
import { RIDES, type Ride } from '../core/rides'
import type { Game } from '../core/game'
import { PLAN } from '../core/plan'
import { loadBest, isOpen } from './save'
import { streak } from '../core/streak'
import { EVENTS } from '../core/events'

const $screen = document.getElementById('screen')!

const star = (on: boolean) =>
  `<svg viewBox="0 0 24 24" class="star ${on ? 'on' : ''}"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z"/></svg>`
const stars = (n: number) => [0, 1, 2].map((i) => star(i < n)).join('')

export function hide() {
  $screen.className = 'screen'
  $screen.innerHTML = ''
}

export interface TitleActions {
  play(day: number): void
  lang(): void
  sound(): void
  muted: boolean
}

export function showTitle(day: number, a: TitleActions) {
  const best = loadBest()
  const chips = [0, 1, 2, 3, 4]
    .map((i) => {
      const open = isOpen(best, i)
      const s = best[i] >= 0 ? `<span class="mini-stars">${stars(best[i])}</span>` : '<span class="mini-stars dim">· · ·</span>'
      return `<button class="day ${i === day ? 'on' : ''}" data-day="${i}" ${open ? '' : 'disabled'}><b>${pick('days', i).slice(0, lang === 'zh' ? 2 : 3)}</b>${s}</button>`
    })
    .join('')
  $screen.className = 'screen show title'
  $screen.innerHTML = `
    <div class="corner"><button class="chip" id="t-lang">${lang === 'zh' ? 'EN' : '中文'}</button>
    <button class="chip" id="t-sound" aria-pressed="${!a.muted}">${a.muted ? '🔇' : '🔊'} ${t('sound')}</button></div>
    <div class="hero">${birdSVG('sleepy')}</div>
    <h1 class="logo">${t('title')}</h1>
    <p class="sub">${t('subtitle')}</p>
    <p class="tagline">${t('tagline')}</p>
    <ol class="how">
      <li><i style="background:${COLORS.wash}"></i>${t('how1')}</li>
      <li><i style="background:${COLORS.dress}"></i>${t('how2')}</li>
      <li><i style="background:${COLORS.commute}"></i>${t('how3')}</li>
    </ol>
    <div class="week">${chips}</div>
    <p class="dayline">${pick('dayLine', day)}</p>
    <button class="btn primary wide" id="t-play">${t('start', { d: pick('days', day) })}</button>`
  $screen.querySelectorAll<HTMLButtonElement>('.day').forEach((b) => (b.onclick = () => showTitle(Number(b.dataset.day), a)))
  $screen.querySelector<HTMLButtonElement>('#t-play')!.onclick = () => a.play(day)
  $screen.querySelector<HTMLButtonElement>('#t-lang')!.onclick = a.lang
  $screen.querySelector<HTMLButtonElement>('#t-sound')!.onclick = a.sound
}

export function showRide(game: Game, choose: (r: Ride) => void) {
  const base = game.now
  const rows = RIDES.map((r) => {
    const at = base + r.minutes
    const late = Math.round(at)
    const cost = game.cost(r)
    const can = cost <= game.score
    const state = late >= 1 ? `<em class="bad">${t('late', { m: late })}</em>` : `<em class="good">${late >= -2 ? t('onTime') : t('spare', { m: -late })}</em>`
    return `<button class="ride" data-k="${r.key}" ${can ? '' : 'disabled'}>
      <span class="r-ico r-${r.key}"></span><b>${t(r.key as Key)}</b>
      <span class="r-at">${t('arriveAt', { t: clock(at) })} ${state}</span>
      <span class="r-cost">${cost ? '−' + cost : t('free')}</span></button>`
  }).join('')
  $screen.className = 'screen show sheet'
  $screen.innerHTML = `<div class="card"><h2>${t('rideTitle')}</h2><p class="muted">${t('rideSub')}</p>
    <div class="rides">${rows}</div><p class="muted small">${t('points')}: <b class="num">${game.score}</b></p></div>`
  $screen.querySelectorAll<HTMLButtonElement>('.ride').forEach((b) => (b.onclick = () => choose(RIDES.find((r) => r.key === b.dataset.k)!)))
}

/** Plan and actual as two bars on the same 80 minutes: the whole idea of the game in one picture. */
function strip(game: Game) {
  const seg = (c: string, m: number, cls = '') => `<i class="${cls}" style="flex:${Math.max(0, m)} 0 0;background:${c}"></i>`
  const plan = game.steps.map((s, i) => seg(COLORS[s.key], PLAN[i][1])).join('') + seg('transparent', 15)
  const act =
    game.steps.map((s) => seg(COLORS[s.key], (s.end ?? 0) - (s.start ?? 0))).join('') +
    seg('transparent', Math.max(0, 15 - game.arrival))
  return `<div class="strip"><div class="row">${plan}</div><div class="row">${act}</div><span class="mark"></span></div>`
}

export interface EndActions {
  next(): void
  again(): void
  week(): void
}

export function showEnd(game: Game, a: EndActions) {
  const e = game.ending!
  const late = Math.max(0, Math.round(e.arrival))
  const title = e.kind === 'late' ? t('lateTitle', { m: late }) : t(e.kind)
  const sub = e.kind === 'late' ? t('subLate') : e.kind === 'early' ? t('subEarly', { m: -Math.round(e.arrival) }) : t('subDot')
  const label: Record<string, Key> = { perfect: 'perfect', done: 'done', late: 'lateR' }
  // A squeezed step shows what its points were multiplied by.
  const kept = (i: number) => (Math.round((game.keeps[i] ?? 1) * 100) < 100 ? `<small>${Math.round(game.keeps[i] * 100)}%</small>` : '')
  const rows = game.steps
    .map((s, i) => `<li><i style="background:${COLORS[s.key]}"></i><span>${t(s.key)}</span><em class="r-${s.result}">${t(label[s.result ?? 'done'])}${kept(i)}</em><b class="num">+${game.points[i] ?? 0}</b></li>`)
    .join('')
  const friday = game.day === 4 && e.stars >= 1
  const canNext = game.day < 4 && e.stars >= 1
  $screen.className = `screen show end ${e.kind}`
  $screen.innerHTML = `<div class="card">
    <div class="hero small">${birdSVG(e.kind === 'late' ? 'urgent' : 'happy')}</div>
    <h2 class="end-title">${title}</h2>
    <p class="muted">${t('arrived')} ${clock(e.arrival)} · ${sub}</p>
    <div class="stars">${stars(e.stars)}</div>
    ${strip(game)}
    <ul class="list">${rows}</ul>
    <div class="totals"><div><b class="num">${game.score}</b><span>${t('points')}</span></div><div><b class="num">${streak.best}</b><span>${t('bestStreak')}</span></div><div><b class="num">×${Math.max(1, Math.min(3, game.bestCombo))}</b><span>${t('bestCombo')}</span></div></div>
    <p class="muted end-event">${game.event.icon} ${pick('events', EVENTS.findIndex((x) => x.key === game.event.key))}</p>
    ${friday ? `<p class="weekend">${t('weekend')}</p>` : ''}
    ${canNext ? `<button class="btn primary wide" id="e-next">${t('nextDay')}</button>` : ''}
    <div class="two"><button class="btn ghost" id="e-again">${t('again')}</button><button class="btn ghost" id="e-week">${t('week')}</button></div></div>`
  $screen.querySelector<HTMLButtonElement>('#e-next')?.addEventListener('click', a.next)
  $screen.querySelector<HTMLButtonElement>('#e-again')!.onclick = a.again
  $screen.querySelector<HTMLButtonElement>('#e-week')!.onclick = a.week
}
