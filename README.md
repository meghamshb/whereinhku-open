# WhereInHKU

[Open WhereInHKU](https://whereinhku.com/) · [Routing code](work/src/routing.js) · [Try a walk](work/qa/walk.mjs)

At the University of Hong Kong, “outside the Main Library” could mean the entrance by the Green Roof on 2/F or the covered walk on G/F. Those two places need different directions.

WhereInHKU lets you choose a starting point, search for a room or place, and preview the walk through campus in 3D. Some routes reach a classroom door. Others end at a lift lobby or the last approach we could map. Check local signs for access and closures. This is an independent student project.

## Run a small example

Use Node.js 22 or later. Both examples run from the repository root with no install, browser, GPU or location permission.

```sh
node work/qa/walk.mjs
node work/qa/nearbyStarts.mjs
```

The first example builds a fictional bridge over a café. Their coordinates overlap on a flat map. The only way down is the lift at the other end of the bridge. The route should print three instructions.

```text
Cross the bridge (12 m)
Take the lift down (8 m)
Walk to the café (12 m)
```

Try removing the lift link. The route becomes unreachable and the test fails. The second example checks how the app ranks nearby starting points, including two entrances at the same horizontal position on different levels. It uses fixed coordinates and measures projection error, not phone accuracy.

## Follow a journey through the code

1. [Search](work/src/places.js) resolves names, room codes and aliases. [Directions](work/src/planner.js) gives the visitor a choice when a match is ambiguous.
2. [My location](work/src/currentStart.js) requests a single reading. [Nearby starts](work/src/nearbyStarts.js) ranks public approaches by horizontal distance. The visitor picks a level or entrance.
3. [The walking network](work/src/network.js) selects plausible entrances. [Routing](work/src/routing.js) connects them using the cost of each passage, stair and lift. The model distinguishes the physical path of each escalator direction.
4. [The walk](work/src/walk.js) and [indoor connections](work/src/inside/connections.js) carry the route into the building. [The renderer](work/src/world.js) draws the surrounding campus.

## Scope of this release

This is the application source from the December 2026 directions and room search release. The graph builder and path search have been separated from the data-loading code so you can run them in isolation. The examples use the same functions as the app.

The complete 3D website requires a separate asset and data build. This repository omits the campus and room JSON files, floor plans, survey archives, scene bundles, models, brand artwork, fonts and opening media. The [viewer build script](work/build.mjs) and dependency lockfile document how those inputs fit together. Running that script with this checkout alone will fail. Use the [hosted map](https://whereinhku.com/) for the full experience.

For a map correction, please include the starting point, destination, floor, and first incorrect turn. Leave out personal schedules, location histories and private plans.

## License and credits

The original application code and examples are available under the [MIT License](LICENSE). Third-party code, data and artwork remain under their respective terms. The license does not cover the hosted map’s separate assets. See [third-party notices](NOTICE.md).
