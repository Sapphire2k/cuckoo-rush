# Cuckoo · On the Dot 酷酷踩点

A small game about one morning, planned backward. Arrive on the dot.

The whole game is one clock face. Your morning is laid on it backward from the arrival time at 12 o'clock:
wash up, breakfast, bathroom, get dressed, commute. Each step is a slice of the clock. The hand never stops.

- **Finish a step before the hand leaves its slice.** Each step is a tiny one-finger game in the middle of the clock.
- **Run over, and the steps after it get squeezed.** You can watch their slices shrink. A squeezed step gives you less time,
  and asks for a little less, but not as much less as the time it lost. Each step keeps at least half of its plan.
- **Delay +5′** (twice a day) gives this step five more minutes, taken from the steps after it.
- **Next →** ends a step now. Half done is "rushed". Less than half is "skipped", and each skip costs a star.
- **The commute never shrinks.** If walking would make you late, you can spend points on a bike, a taxi, or a rocket.
- The red slice after 12 is "late". Arrive within two minutes before 12 and you are **on the dot**.

Five days, Monday to Friday. Each day runs a little faster. A day opens when the day before has a star.

## The idea

This game comes from [Cuckoo](https://github.com/Sapphire2k/cuckoo), a real planner that works backward from when you
need to arrive. The rules of the game are the rules of the app: overtime squeezes later steps in proportion, never past half;
Delay borrows from the future; the commute is fixed; and when you are short, the only way out is a faster ride.

## The steps

| Step | What you do |
| --- | --- |
| Wash up | Tap the bubbles. Each pop plays the next note of a tune. |
| Breakfast | The pan flips toast, eggs and cereal. Turn the bowl around the rim to catch them. |
| Bathroom | Hold to pull the toilet paper. Let go at the scissors line. |
| Get dressed | Three clothes rails turn: shirts, trousers, shoes. Tap when the piece under ▼ matches the figure. |
| Commute | A round road around town. Tap to switch lanes. Cars slow you down, green lights carry you. |

Keyboard: Space (tap / hold), arrow keys, D (Delay), Enter (Next).

## Run it

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # the plan rules
npm run build      # static files in dist/
```

Pushing to `main` deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Made with

TypeScript, Canvas 2D, Web Audio. No game engine, no image or sound files: every sound (marimba, wind chime, the cuckoo
call) is made in code. English and Chinese. Respects reduced motion.

`docs/muse-prototype.html` is the first prototype this version grew from.

## License

MIT © 2026 Sapphire2k
