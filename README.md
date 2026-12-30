# Junction LiDAR site

[Open the public site](https://isaac-rnd.github.io/junction-lidar-site/)

This repository contains the React product page, synthetic playback and field guide. The native application is private. All scene geometry is generated locally in `src/cloud.js`. The demo uses no recordings, engine binaries, weights or external requests.

## Develop

The v0.14.0 queue uses 21 fictional encounters on eight drives. Switch to drive order to compare coverage at a fixed budget. The browser example illustrates the workflow with a simplified set of features. No inference runs in the browser. The public summary in `src/v14.json` contains selected aggregate search, GPU worker and detection measurements. The prior v0.13.0 display test is historical. No on-screen v0.14.0 result is available.

The tour includes a synthetic lane exercise with an adjustable barrier position, lane width and missing scan. The four synthetic scenes support filtering, review and CSV export. The pilot checklist and calculator use local, illustrative inputs. The site sends no telemetry and stores no user information.

The native measurements in `src/measures.json` come from the engine release’s aggregate report generator. The application submission rate, foreground coverage and partial display latency are distinct. The run did not verify continuous 60 FPS. The field guide includes equipment comparisons on two image samples, live road-user tradeoffs, short imported-clip checks and an independent review protocol.

Use Node 22.19 or a compatible newer version, then run `npm ci` and `npm run dev`. Edit the page and documentation in `src/main.jsx` and styles in `src/style.css`.

## Publish

Run `npm run build` and `npm run preview`. Check playback, keyboard navigation, responsive layout and all documentation links. Review the generated files under `docs/` and commit them with the source on main. GitHub Pages serves that folder at the project URL. The build uses relative links and checks for missing assets and recording formats. Review the staged files manually as well.

Manrope and IBM Plex Mono are bundled with their licenses in `public/`. The historical display results on the page describe a native foreground benchmark. They do not measure the synthetic canvas demo.
