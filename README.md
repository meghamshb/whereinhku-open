<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/whereinhku-dark.svg">
    <img src="docs/images/whereinhku.svg" width="350" alt="WhereInHKU">
  </picture>
</h1>

<p align="center"><strong>3D campus navigation for the University of Hong Kong</strong></p>

<p align="center">
  <a href="work/package.json"><img src="https://img.shields.io/badge/Three.js-r187-2f3742?style=flat-square" alt="Three.js r187"></a>
  <a href="#run-the-examples"><img src="https://img.shields.io/badge/Node.js-22%2B-327653?style=flat-square" alt="Node.js 22 or later for examples"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-a43132?style=flat-square" alt="MIT license for application code"></a>
</p>

<p align="center">
  <a href="https://whereinhku.com/"><strong>Open the map</strong></a> &nbsp;·&nbsp;
  <a href="https://whereinhku.com/#room=MWT4&amp;fromNode=LIB">Try a route</a> &nbsp;·&nbsp;
  <a href="https://github.com/meghamshb/whereinhku-open/issues/new">Report a map error</a>
</p>

<a href="https://whereinhku.com/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/campus.jpg">
    <img src="docs/images/campus.gif" width="100%" alt="A 3D view of the Main Building clock tower and the hillside campus behind it">
  </picture>
</a>

WhereInHKU lets you search for a classroom, lecture theatre or café and preview the walk in your browser. Choose a starting point, check the route from above, then follow it in first person through walkways, lifts and corridors.

## From the Main Library to Meng Wah

[Open this walk](https://whereinhku.com/#room=MWT4&fromNode=LIB) to see how to get from the Main Library to Lecture Theatre 4 on 1/F of the Meng Wah Complex. Select **Start walk** to follow the route.

<p align="center">
  <img src="docs/images/room.png" width="31%" alt="MWT4 search result showing the Meng Wah Complex and the Directions button">
  &nbsp;
  <img src="docs/images/route.png" width="31%" alt="Route overview from the Main Library to MWT4 with an estimated walking time of five minutes">
  &nbsp;
  <img src="docs/images/walk.png" width="31%" alt="First-person directions along the covered walkway towards the Green Roof">
</p>

<details>
<summary>See the MWT4 entrance beside Theatre 5</summary>

![The doors to lecture theatres 4 and 5 on the first floor of Meng Wah, with 4 on the left](docs/images/mwt4.jpg)

</details>

Indoor coverage varies by building. Some routes reach the classroom door. Others end at the nearest mapped entrance or lift lobby. Follow posted signs for closures and access restrictions.

## Run the examples

This repository contains the application source and two standalone examples. The [full viewer build](work/build.mjs) requires campus data, room plans, 3D models and other assets excluded from this release.

With **Node.js 22 or later**, run these commands from the repository root. No dependency installation is required.

```sh
node work/qa/walk.mjs
node work/qa/nearbyStarts.mjs
```

- [`walk.mjs`](work/qa/walk.mjs) routes a pedestrian from a bridge to a café directly below it. The test checks that the route crosses the bridge and takes the only available lift.
- [`nearbyStarts.mjs`](work/qa/nearbyStarts.mjs) uses fixed coordinates to test map projection and entrance ranking, including two entrances on different floors at the same position.

## How routing works

The Main Library has a ground-floor entrance and another entrance on the Green Roof at 2/F. WhereInHKU treats them as separate starting points. A location reading can suggest nearby entrances, but the person walking chooses the level.

| Component | Source | What it does |
| --- | --- | --- |
| Search | [Places](work/src/places.js) · [Planner](work/src/planner.js) | Matches room codes, building names and aliases. |
| Starting point | [Location](work/src/currentStart.js) · [Nearby starts](work/src/nearbyStarts.js) | Ranks entrances by horizontal distance from a single location reading. |
| Routing | [Network](work/src/network.js) · [Pathfinding](work/src/routing.js) | Connects entrances using paths, stairs, lifts and escalators. Each escalator direction can follow a different path. |
| 3D preview | [Walk](work/src/walk.js) · [Interiors](work/src/inside/connections.js) · [Renderer](work/src/world.js) | Follows the route from outdoor paths into buildings. |

## Map corrections

[Open an issue](https://github.com/meghamshb/whereinhku-open/issues/new) with the starting point, destination, floor and first incorrect turn. A short description of the correct path helps. Please omit personal schedules and location history.

## License and credits

WhereInHKU is an independent student project. The [MIT License](LICENSE) covers the original application code and examples. The map previews, wordmark and underlying campus assets are excluded.

Map data includes contributions from the Hong Kong Lands Department and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). See [third-party notices](NOTICE.md) for data sources and software licenses.
