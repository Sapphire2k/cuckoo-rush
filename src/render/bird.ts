// The cuckoo from the logo, in its glowing clock door, as an SVG string.
// Moods: calm (waiting), urgent (running late), happy (step done / arrived), sleepy (title).

export type Mood = 'calm' | 'urgent' | 'happy' | 'sleepy'

const INK = '#141218'
const SPOTS = [[0, 0], [8, -5], [6, 6], [15, 2]]

function eyes(mood: Mood) {
  if (mood === 'sleepy')
    return `<g stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M82 106 q6 5 12 0"/><path d="M106 106 q6 5 12 0"/></g>`
  if (mood === 'happy')
    return `<g stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M82 107 q6 -8 12 0"/><path d="M106 107 q6 -8 12 0"/></g>`
  const r = mood === 'urgent' ? 8 : 7
  const brows =
    mood === 'urgent'
      ? `<g stroke="${INK}" stroke-width="3" stroke-linecap="round"><path d="M80 92 L94 96"/><path d="M120 92 L106 96"/></g><path d="M134 84 q-6 9 0 12 q6 -3 0 -12 Z" fill="#8fd3ff"/>`
      : ''
  return `<circle cx="88" cy="105" r="${r}" fill="${INK}"/><circle cx="112" cy="105" r="${r}" fill="${INK}"/><circle cx="90.5" cy="102" r="2.6" fill="#fff"/><circle cx="114.5" cy="102" r="2.6" fill="#fff"/>${brows}`
}

function beak(mood: Mood) {
  if (mood === 'calm' || mood === 'sleepy')
    return `<path d="M91 113 Q100 108 109 113 L100 122 Z" fill="#ff8a2a" stroke="#6e2d10" stroke-width="1.5" stroke-linejoin="round"/>`
  return `<path d="M91 114 Q100 108 109 114 L100 119 Z" fill="#ff8a2a" stroke="#6e2d10" stroke-width="1.5" stroke-linejoin="round"/><path d="M93 118 Q100 132 107 118 Z" fill="#b0441b" stroke="#6e2d10" stroke-width="1.5"/>`
}

const wing = (side: 'l' | 'r') => {
  const d = side === 'l' ? 'M70 128 C52 116 34 110 28 118 C24 130 40 146 66 150 Z' : 'M130 128 C148 116 166 110 172 118 C176 130 160 146 134 150 Z'
  const dots = SPOTS.map(([x, y]) => `<circle cx="${side === 'l' ? 52 + x : 148 - x}" cy="${130 + y}" r="2.4" fill="#8e8c96"/>`).join('')
  return `<g class="wing ${side}"><path d="${d}" fill="#4a4850" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>${dots}</g>`
}

const DOOR = `<g class="door">
<circle cx="100" cy="104" r="98" fill="url(#halo)"/>
<path d="M34 176 V72 Q34 34 100 30 Q166 34 166 72 V176 Z" fill="url(#door)" stroke="#6e2d10" stroke-width="7"/>
<g stroke="#fff1d6" fill="none" opacity="0.45" stroke-linecap="round"><circle cx="100" cy="86" r="42" stroke-width="2.5"/><circle cx="100" cy="86" r="36" stroke-width="1" stroke-dasharray="2 4"/><path d="M100 48 v8 M138 86 h-8 M62 86 h8" stroke-width="3"/><path class="hand" d="M100 86 V54" stroke-width="3.5"/></g>
<rect x="30" y="150" width="140" height="26" rx="6" fill="#d8692a" stroke="#6e2d10" stroke-width="5"/></g>`

const DEFS = `<defs><radialGradient id="halo" cx="50%" cy="55%" r="55%"><stop offset="0%" stop-color="#ffb35c" stop-opacity="0.5"/><stop offset="100%" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient><radialGradient id="door" cx="50%" cy="45%" r="65%"><stop offset="0%" stop-color="#ffd690"/><stop offset="55%" stop-color="#f5953f"/><stop offset="100%" stop-color="#c25a22"/></radialGradient></defs>`

export function birdSVG(mood: Mood, door = true): string {
  const zz = mood === 'sleepy' ? `<g fill="#cbbde9" font-weight="700" font-family="system-ui"><text class="zz" x="138" y="70" font-size="18">z</text><text class="zz z2" x="152" y="54" font-size="14">z</text></g>` : ''
  return `<svg viewBox="0 0 200 200" class="bird ${mood}" aria-hidden="true">${DEFS}${door ? DOOR : ''}<g class="body">${wing('l')}${wing('r')}
<path d="M68 122 C66 150 72 172 100 174 C128 172 134 150 132 122 Z" fill="#2b2930" stroke="${INK}" stroke-width="3.5"/>
<ellipse cx="100" cy="152" rx="20" ry="20" fill="#eedfc6"/>
<g fill="#2b2930" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"><path d="M96 70 C88 56 84 46 92 44 C98 46 100 58 100 70 Z"/><path d="M102 70 C104 56 110 48 116 50 C118 56 110 64 104 72 Z"/><path d="M94 72 C84 66 76 62 78 58 C84 56 92 64 96 70 Z"/></g>
<circle cx="100" cy="104" r="36" fill="#2b2930" stroke="${INK}" stroke-width="3.5"/>
<path d="M100 96 C92 86 72 88 72 106 C72 124 88 132 100 132 C112 132 128 124 128 106 C128 88 108 86 100 96 Z" fill="#eedfc6"/>
<ellipse cx="80" cy="116" rx="6.5" ry="4" fill="#ff8fa6" opacity="0.8"/><ellipse cx="120" cy="116" rx="6.5" ry="4" fill="#ff8fa6" opacity="0.8"/>
${eyes(mood)}${beak(mood)}${zz}</g></svg>`
}
