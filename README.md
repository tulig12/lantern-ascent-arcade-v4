# Lantern Ascent v4

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/tulig12/lantern-ascent-arcade-v4/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/tulig12/lantern-ascent-arcade-v4/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

It is the last night of the lantern festival in a riverside town. You are the
keeper of the last sky-lantern, a small paper lantern with a living flame
inside it. The town below has gone dark, house by house, and the only light
left in the sky is yours. Guide the lantern up through the night, feed its
flame with fireflies, and do not let the storm take it.

## How to play

- **Steer** with the arrow keys or WASD — or lean toward the mouse pointer.
  The lantern drifts upward on its own; you thread the path.
- **Catch fireflies** to feed the flame: points, a soft chime, and a combo
  that multiplies the points when you catch several in a row.
- **Dodge the storm crows** and the bellies of the **thunderclouds** — either
  one tears a lantern. You begin with three.
- **Ride the warm updrafts** rising from the town's chimneys: the lantern
  climbs fast, and fireflies caught on the way are worth double.
- **Click or press Space to flare** — a bright burst that scatters nearby
  crows for a moment.
- Fill the flame's ring to turn the **wave**: the night grows darker, the
  wind pushes harder, the crows come faster. There is no final wave.
- **P** pauses, **M** silences the sound, **R** flies again after the end.

## The game

A complete arcade game in one canvas: a title screen over the sleeping town,
endless waves of night, a score at the top with the wave number and the
lanterns counted beside it, and a game-over screen with the final score in
large numerals. All art is drawn in code and all sound is synthesised with
WebAudio — nothing is loaded from the network.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step: the game is plain static files under `game/`. The hand-in
program `main.ts` (Node 22) copies `game/` and `screenshots/` to `/output`
and writes `/output/dossier.json`.

## Entry

An entry for the make.fun bounty
[Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000)
(`best-arcade-game-20261201-2000`).

## License

MIT — see [LICENSE](LICENSE).
