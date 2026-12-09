// Every sound is made in code with Web Audio: soft marimba, wind chime, the cuckoo call.
// No sound files, so nothing to license and nothing to download.

/** C major pentatonic, two octaves. Any order sounds kind. */
export const SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51]

export class Sfx {
  private ac: AudioContext | null = null
  private out: GainNode | null = null
  muted = false

  /** Browsers start audio only after a tap. Call this from one. */
  unlock() {
    if (!this.ac) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ac = new AC()
      const comp = this.ac.createDynamicsCompressor()
      this.out = this.ac.createGain()
      this.out.gain.value = 0.55
      this.out.connect(comp).connect(this.ac.destination)
    }
    if (this.ac.state === 'suspended') void this.ac.resume()
  }

  private ready() {
    return this.ac && this.out && !this.muted ? { ac: this.ac, out: this.out, t: this.ac.currentTime } : null
  }

  private tone(freq: number, at: number, len: number, vol: number, type: OscillatorType = 'sine', attack = 0.004) {
    const r = this.ready()
    if (!r) return
    const o = r.ac.createOscillator()
    const g = r.ac.createGain()
    o.type = type
    o.frequency.value = freq
    const t0 = r.t + at
    g.gain.setValueAtTime(0, t0)
    g.gain.linearRampToValueAtTime(vol, t0 + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len)
    o.connect(g).connect(r.out)
    o.start(t0)
    o.stop(t0 + len + 0.05)
  }

  /** A wooden marimba note: a round fundamental plus a short bright overtone. */
  marimba(freq: number, at = 0, vol = 0.32) {
    this.tone(freq, at, 0.9, vol)
    this.tone(freq * 4, at, 0.12, vol * 0.18)
    this.tone(freq * 10, at, 0.03, vol * 0.05)
  }

  /** A wind chime: a few inharmonic partials with a long tail. */
  chime(base = 1318.5, at = 0, vol = 0.12) {
    for (const [k, v] of [[1, 1], [2.76, 0.4], [5.4, 0.16]] as const) this.tone(base * k, at, 2.2 / k + 0.4, vol * v, 'sine', 0.01)
  }

  /** Cu-ckoo: two falling notes, flute-soft. */
  cuckoo(at = 0, vol = 0.24) {
    this.tone(659.25, at, 0.5, vol, 'triangle', 0.02)
    this.tone(523.25, at + 0.26, 0.7, vol, 'triangle', 0.02)
  }

  /** The clock: a tiny wooden tick. */
  tick(vol = 0.05) {
    this.tone(2400, 0, 0.025, vol, 'square', 0.001)
  }

  /** A soft, low "oops". Never harsh. */
  thud(vol = 0.22) {
    const r = this.ready()
    if (!r) return
    const o = r.ac.createOscillator()
    const g = r.ac.createGain()
    o.frequency.setValueAtTime(220, r.t)
    o.frequency.exponentialRampToValueAtTime(110, r.t + 0.18)
    g.gain.setValueAtTime(vol, r.t)
    g.gain.exponentialRampToValueAtTime(0.0001, r.t + 0.25)
    o.connect(g).connect(r.out)
    o.start()
    o.stop(r.t + 0.3)
  }

  /** Step done: a rising three-note figure. Perfect adds the cuckoo. */
  done(perfect: boolean) {
    ;[0, 2, 4].forEach((i, k) => this.marimba(SCALE[i + 3], k * 0.07, 0.26))
    if (perfect) this.cuckoo(0.25, 0.2)
  }

  /** The hand passed the end of the step. */
  overtime() {
    this.chime(988, 0, 0.1)
    this.chime(740, 0.18, 0.1)
  }

  arrive(kind: 'onTheDot' | 'early' | 'late') {
    if (kind === 'late') {
      ;[4, 2, 0].forEach((i, k) => this.marimba(SCALE[i], k * 0.16, 0.24))
      return
    }
    ;[0, 2, 4, 5, 7].forEach((i, k) => this.marimba(SCALE[i + 2], k * 0.09, 0.26))
    this.chime(1568, 0.5, 0.12)
    this.cuckoo(0.7)
    if (kind === 'onTheDot') this.cuckoo(1.5)
  }
}

export const sfx = new Sfx()

/** A light tap on phones that support it. */
export function buzz(ms = 12) {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(ms)
}
