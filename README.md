# WhereInHKU

WhereInHKU is an interactive 3D map of the University of Hong Kong. Search by room code or place name, choose a starting point and preview outdoor and indoor routes in first person.

**[Open the map](https://whereinhku.com/)** · [Report a map error](https://github.com/meghamshb/whereinhku-open/issues/new)

Indoor coverage varies by building. Some routes reach the classroom door, while others end at an entrance or lift lobby. Follow campus signs for closures and access restrictions.

## Repository scope

This repository contains the application source from the December 2026 release and two standalone examples. The [3D viewer](work/build.mjs) cannot be built from this checkout alone. It requires campus and room data, 3D models and other assets excluded from the public release.

## Running the examples

Run both commands from the repository root with **Node.js 22 or later**. No package installation is required.

```sh
node work/qa/walk.mjs
node work/qa/nearbyStarts.mjs
```

- [`walk.mjs`](work/qa/walk.mjs) checks a simulated route from a footbridge to a café directly below it. The only connection is a lift at the far end of the bridge. It also tests the return trip and an unreachable entrance.
- [`nearbyStarts.mjs`](work/qa/nearbyStarts.mjs) uses fixed coordinates to check map projection and the ranking of nearby entrances, including two on different floors at the same location.

## How routing works

The Main Library has entrances on G/F and on the Green Roof at 2/F. WhereInHKU treats them as separate destinations so the route leads to the correct level.

| Component | Responsibility |
| --- | --- |
| [Search](work/src/places.js) and [directions](work/src/planner.js) | Match room codes, names and aliases to destinations. |
| [Location](work/src/currentStart.js) and [nearby entrances](work/src/nearbyStarts.js) | Use a single location reading to suggest starting points. The user confirms the entrance or level. |
| [Walking network](work/src/network.js) and [pathfinding](work/src/routing.js) | Select entrances and calculate a route along connected paths, stairs, lifts and escalators. |
| [Walk preview](work/src/walk.js), [indoor connections](work/src/inside/connections.js) and [renderer](work/src/world.js) | Display the route through outdoor and indoor spaces in 3D. |

## Map corrections

[Open an issue](https://github.com/meghamshb/whereinhku-open/issues/new) with the starting point, destination, floor and first incorrect turn. If you know the correct route, describe it briefly. Omit personal schedules and location history.

## License

WhereInHKU is an independent student project. The [MIT License](LICENSE) covers the original application code and examples only. Third-party software, map data and artwork remain subject to their own terms. See [third-party notices](NOTICE.md).
