# Cuckoo · On the Dot 酷酷踩点

A small game about one morning, planned backward. Arrive on the dot.

The whole game is one clock face. Your morning is laid on it backward from the arrival time at 12 o'clock:
wash up, breakfast, bathroom, get dressed, commute. Each step is a slice of the clock. The hand never stops.

- **Finish a step before the hand leaves its slice.** Each step is a one-finger game that fills the room;
  the clock hangs on the wall above it while you play.
- **A step ends only when it's done.** There is no skipping. Finish early, and the spare minutes go to the steps after it.
- **Run over, and the steps after it get squeezed.** You can watch their slices shrink. A squeezed step gives you less time,
  and asks for a little less, but not as much less as the time it lost. Each step keeps at least half of its plan.
  **A squeezed step also scores less**, in proportion to the time it kept: squeezed to 70%, it pays 70%.
- **Delay +5′** (twice a day) gives this step five more minutes, taken from the steps after it. It is free if you have
  spare time; otherwise the later steps are squeezed and score less. A delayed step can't be perfect.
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
| Breakfast | The pan flips toast, eggs and cereal. Slide the bowl to catch them, and let the burnt toast drop. |
| Bathroom | Hold to pull the toilet paper. Let go at the scissors line, which sometimes drifts. |
| Get dressed | Three clothes rails slide past the mirror: shirts, trousers, shoes. Tap when the mirror matches the card. |
| Commute | A three-lane road to the office. Tap left or right to switch lanes. Cars slow you down, green lights carry you, coffee is a bonus. |

## Every morning is a little different

- **Today's news.** Each day draws one event: sunny, rain, overslept, coffee, a cat on the counter, a ride sale, a lucky day.
  It shows on the clock before you start and changes one or two rules for that day.
- **Easy or tricky.** Each step rolls its own difficulty. Later days lean tricky.
- **Streak.** Every hit adds to your streak and scores more than the last. A miss resets it. Gold pieces count double.
- **Flow.** Five in a row and the clock slows down for a few seconds. Two clean steps in a row start the next one in Flow.
- **The golden alarm.** Now and then a golden clock floats by. Tap it for Flow and bonus points.

Keyboard: Space (tap / hold), arrow keys, D (Delay).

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
