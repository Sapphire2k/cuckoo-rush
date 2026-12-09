# Cuckoo Rush 《酷酷快跑》

A casual time-management game: every morning, help a cuckoo bird finish a chain of routine tasks and arrive on the dot. Run over and the tasks after it get squeezed, and squeezed tasks score less.

Built from [Cuckoo](https://github.com/Sapphire2k/cuckoo), a departure-time reverse planner — the same 65-minute template, the same Delay +5 rule, now as a playable game.

## Play

https://sapphire2k.github.io/cuckoo-rush/

(Deploys with GitHub Pages from the `main` branch through GitHub Actions. No backend, no login, works on a phone.)

## How to play

The whole morning is one clock face, laid out backward from the arrival time at 12 o'clock. Each task is a slice of the clock, and the hand never stops:

1. **Wash** (5 min) — tap the bubbles before they float away. Each pop plays the next note of a tune.
2. **Breakfast** (10 min) — the pan flips toast, eggs and cereal; slide the bowl to catch them. Let the burnt toast drop.
3. **Toilet** (10 min) — hold to pull the toilet paper, let go at the scissors line. Sometimes the line drifts.
4. **Get Dressed** (10 min) — three clothes rails slide past the mirror; tap when the mirror matches the outfit card.
5. **Commute** (30 min) — a three-lane road to the office: switch lanes, dodge cars, grab green lights and coffee.

## Rules

- **No skipping:** a task ends only when it is done. Finish early and the spare minutes go to the tasks after it.
- **Squeeze:** run over and the later tasks shrink in proportion, never below half of their plan. The commute never shrinks.
- **Delay:** 2 uses per day. Each Delay gives the current task 5 more minutes, taken from the tasks after it. A delayed task can't be perfect.
- **Scoring:** done +100, perfect (over 30% of the task time left) +150, consecutive good finishes build a ×2 / ×3 combo, late +50. A squeezed task pays in proportion to the time it kept (squeezed to 70%, it pays 70%).
- **Streak and Flow:** every hit adds to the streak and scores more than the last; a miss resets it. Five in a row and the clock slows down for a few seconds.
- **Arrival:** on the dot (within 2 minutes) +300, early +100, late −20 per minute.
- **Stars:** on time 3 stars, late within 5 minutes 2 stars, late 5–15 minutes 1 star, over 15 minutes late 0 stars.
- **Rides:** if walking would make you late, spend points on a bike, a taxi or a rocket.

## Every morning is a little different

- **Daily event:** sunny, rain, overslept, good coffee, a hungry cat, a taxi sale or a lucky day. Each one changes a rule or two.
- **Random difficulty:** each task rolls easy or tricky. Later days lean tricky.
- **Golden alarm:** now and then a golden clock floats by. Tap it for Flow and bonus points.

## Status

Five days, Monday to Friday. Each day runs a little faster, and a day opens when the day before has a star. English and Chinese.

## Run it

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # the plan rules
npm run build      # static files in dist/
```

TypeScript, Canvas 2D, Web Audio. No game engine, no image or sound files: every sound is made in code. `docs/muse-prototype.html` is the first prototype this version grew from.

## License

[MIT](LICENSE) © 2026 Sapphire2k
