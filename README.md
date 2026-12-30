# Kumiko

![A star of wooden lattice hanging in a dark tea room, lit from inside, its hemp-leaf pattern thrown over the walls, the ceiling and the table](media/star.jpg)

Kumiko is the Japanese craft of fitting thin strips of wood into a lattice, without nails. Here such panels are folded into lanterns and
a standing screen, and their light goes round a small tea room. Made with [Daedala](https://github.com/metavert-io/daedala) and traced live
in the browser with WebGPU.

https://github.com/user-attachments/assets/faca6e33-38b7-4393-a3b0-040279a247fe

**See it live** at [demos.metavert.io/kumiko](https://demos.metavert.io/kumiko/index.html), in a browser with WebGPU, and more
about it at [metavert.io/3dweb/kumiko](https://metavert.io/3dweb/kumiko).

**The tour** takes two and a half minutes: a star of sixty panels, a lantern inside a lantern, a cube, a drum, a vase, a screen in the
afternoon sun, a tower of four cubes, several of them together, and last how one is made. The names at the bottom go straight to each. Drag
to walk round the room, drag a lantern to turn it, and use the bar to run the time either way. The page has no server and sends nothing
anywhere.

## What is worked out

| What | How |
|---|---|
| The lattice: strips, slips and frames as exact solids, in six patterns, on flat panels or bent round a drum or a vase | `daedala/solvers/lattice` |
| The lantern that closes: twenty hinged panels fold from flat into an icosahedron, and none passes through another (tested) | `foldingLantern` in `daedala/solvers/lattice` |
| Lamp light and sunlight through the lattice, with a shadow ray for every pixel, so the pattern on the walls is as sharp as the lamp is small | `lattice_blocks`, in this project's own shader |
| Light that has bounced round the room: one path for every four pixels each frame, gathered over the frames and followed as things move | `web/src/room.wgsl` and `web/src/finish.wgsl` |
| The joints: strips lapped by thirds where three cross, and the hemp leaf as one folded slip and a second set in the fold | `web/src/room.wgsl` |

Chosen by eye, not worked out: the room, the colours of the wood, how bright the lamps and the evening are, the size of the lamp, its small
unrest, the cameras, and the paths of the pieces and the hammer. Nobody is in the picture: the tools move by themselves.

## Daedala features used

- **Solver, in the page:** `daedala/solvers/lattice` (`latticeWGSL`, `packLattice`, `foldingLantern`, `icosahedronPanels`, `starPanels`,
  `cubePanels`, `screenPanels`, `roundPanels`, `placeLattice`).
- **Build:** `daedala/vite`.

## Pictures

![Four small cubes of lattice stacked into a tower, the third one brightly lit, its cherry blossom pattern on the walls](media/tower.jpg)

The light climbs from one cube to the next.

![A vase-shaped lantern of hemp-leaf lattice, the pattern widening with it and thrown large on the wall behind](media/vase.jpg)

The leaves widen with the vase.

![A folding screen of lattice on a low table in afternoon sun, its shadow running over the wood towards us](media/screen.jpg)

An afternoon goes by.

![A triangular panel half made on a table: a wooden grid in its frame, a few leaves in place, and a small hammer tapping one home](media/making.jpg)

Each leaf is set into its triangle and tapped home.

## Run it

Requirements: Node 22.18 or newer, and a browser with WebGPU (current Chrome or Edge, Safari 26 or later).

```sh
npm ci              # Daedala comes from GitHub, at the commit in package.json
npm run dev         # http://127.0.0.1:4463
npm run build       # the page, a static site in web/dist
npm test            # the checks that need no graphics card
```

`npm run still -- OUT.jpg 7 1600 900 240` takes a fine picture of any second of the tour (macOS, with Chrome).

## Known limits

- It has been tried in Chrome on one Mac mini (M6). It has not been tried in Safari, on a phone or on a slower laptop. The page draws fewer
  pixels while things move if the graphics card can't keep up, and all of them as soon as they stand still.
- The lamp is far smaller than a real one, for crisp shadows, and the sun a little smaller than the real sun.
- Planing the strips and sawing their notches are not shown yet.

## Credits

No outside models, textures or photographs are used. The patterns are traditional ones. See [CREDITS.md](CREDITS.md).

## Licence

MIT, copyright Metavert LLC: see [LICENSE](LICENSE).

Made with Daedala and Claude Code.
