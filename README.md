# Amer Karim · Impulse and Force-Time

The impulse a hit gives, the average force over a contact time, a stop from a speed and a distance, and the area under a force-time graph. In Arabic.

**Live:** https://amerkarim8.github.io/Amer-Karim-Impulse-and-Force-Time/

## What it does

1. **The impulse.** `J = m(v − u)`, with the momentum before and after beside it, so the sign is visible: a ball that rebounds changes momentum more than one that stops.
2. **The average force.** `F = J/Δt`. A 0.2 kg ball changing from 10 m/s to −8 m/s in 10 ms is 360 N, and the page shows the same hit over ten times as long as 36 N, which is the whole idea behind airbags and crumple zones.
3. **Stopping in a distance.** From the mass, speed and stopping distance: the deceleration, the time and the force. A 1200 kg car from 15 m/s in 30 m is 3.75 m/s² for 4 s and 4500 N, and doubling the distance halves the force.
4. **A triangular pulse.** The area under a force-time graph: half the peak times the duration, with the mean force that would carry the same impulse.

A mass, contact time, speed, distance, peak force or pulse duration of zero or below, and a speed that is not a number, are refused in Arabic.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Impulse.hit(0.2, 10, -8, 10).averageForceN   // 360 N
Impulse.compare(0.2, 10, -8, 10, 100).ratio  // 10
Impulse.stop(1200, 15, 30).forceN            // 4500 N
Impulse.triangularPulse(500, 40).impulseNs   // 10 N·s
```

## Tests

```bash
npm test
```

Nine tests with the built-in `node:test` runner: the 3.6 N·s rebound with its 360 N, stopping giving a smaller impulse than rebounding, the tenfold contact time giving a tenth of the force, the 1200 kg car, the longer distance giving less force, the triangular pulse, seven refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without converting milliseconds itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
