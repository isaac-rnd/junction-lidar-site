# Junction LiDAR site

[Open the public site](https://isaac-rnd.github.io/junction-lidar-site/)

This repository contains the React product page, synthetic playback and field guide. The native application is private. All scene geometry is generated locally in `src/cloud.js`. The demo uses no recordings, engine binaries, weights or external requests.

## Develop

The v0.12.0 tour follows four synthetic scenes, including a cone taper and striped barricade, through import, filtering, review and CSV export. The pilot checklist creates a text brief locally. The editable pilot comparison uses illustrative inputs. It sends no telemetry. Changes stay in memory until reload. No user information is submitted. The benchmark section reports the 30-minute native run, distinguishes display refresh from sensor cadence and separates the older offline accuracy figures from the live path.

Use Node 22.19 or a compatible newer version, then run `npm ci` and `npm run dev`. Edit the page and documentation in `src/main.jsx` and styles in `src/style.css`.

## Publish

Run `npm run build` and `npm run preview`. Check playback, keyboard navigation, responsive layout and all documentation links. Review the generated files under `docs/` and commit them with the source on main. GitHub Pages serves that folder at the project URL. The build uses relative links and checks for missing assets and recording formats. Review the staged files manually as well.

Manrope and IBM Plex Mono are bundled with their licenses in `public/`. The historical display results on the page describe a native foreground benchmark. They do not measure the synthetic canvas demo.
