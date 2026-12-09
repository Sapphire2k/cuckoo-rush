// Text around the clock: arrival, day and score on top; the step and its goal below; the two buttons.
// Each field is only written when it changes.

import { t, pick, clock, type Key } from '../i18n'
import { COLORS } from '../games/types'
import type { Game } from '../core/game'

const el = (id: string) => document.getElementById(id)!
const last = new Map<string, string>()

function put(id: string, html: string) {
  if (last.get(id) === html) return
  last.set(id, html)
  el(id).innerHTML = html
}

export function resetHud() {
  last.clear()
}

export function drawHud(game: Game) {
  const playing = game.phase === 'play' || game.phase === 'ride' || game.phase === 'intro'
  document.body.classList.toggle('playing', playing)
  put('h-by', t('arriveBy'))
  put('h-target', clock(0))
  put('h-day', pick('days', game.day))
  put('h-score', t('pts', { n: game.score }))
  const late = Math.round(game.arrival)
  put('h-status', late >= 1 ? `<span class="bad">${t('late', { m: late })}</span>` : `<span class="good">${late <= -1 ? t('spare', { m: -late }) : t('onTime')}</span>`)
  put('h-eta', clock(game.arrival))

  const s = game.cur
  const m = game.phase === 'play' ? game.mini : null
  const spice = !m || game.spice === 1 ? '' : game.spice > 1 ? `<em class="tag hard">${t('tricky')}</em>` : `<em class="tag easy">${t('easy')}</em>`
  // A squeezed step says so, with what its points are multiplied by.
  const k = Math.round(game.keep * 100)
  const squeeze = m && k < 100 ? `<em class="tag squeeze">${t('squeezed', { k })}</em>` : ''
  put('s-name', game.phase === 'intro' ? pick('dayLine', game.day) : `<i style="background:${COLORS[s.key]}"></i>${t(s.key)}${spice}${squeeze}`)
  put('s-hint', m ? t(`${s.key}Hint` as Key) : '')
  if (m && s.key === 'commute') put('s-pips', `<span class="bar"><i style="width:${Math.round(m.progress() * 100)}%"></i></span>`)
  else if (m) put('s-pips', Array.from({ length: m.goal }, (_, i) => `<i class="${i < m.got ? 'on' : ''}" style="--c:${COLORS[s.key]}"></i>`).join(''))
  else put('s-pips', '')

  const commute = s.key === 'commute'
  const can = game.phase === 'play' && !commute
  const delayBtn = el('b-delay') as HTMLButtonElement
  delayBtn.disabled = !can || game.delays <= 0
  put('b-delay-t', t('delay'))
  put('b-delay-p', [0, 1].map((i) => `<b class="${i < game.delays ? 'on' : ''}"></b>`).join(''))
  el('stage').classList.toggle('over', game.overtime)
}

let toastTimer = 0
export function toast(text: string) {
  const box = el('toast')
  box.textContent = text
  box.classList.add('show')
  el('hud').classList.add('toasting')
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    box.classList.remove('show')
    el('hud').classList.remove('toasting')
  }, 2200)
}
