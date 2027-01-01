# Junction LiDAR site

Version 0.21.0 shows first-pass and final search agreement, a separate camera-box comparison, blocked-lane cues and a 30-minute replay chart. The aggregate data in src/release21.json comes from the private engine’s release check. The 100M run uses generated binary signatures. On-screen performance, full-drive lane closure accuracy and human savings remain unmeasured.

Version 0.20.0 compares ten-million-event synthetic queries, two input resolutions with an optional size filter, and three replay schedules. The public page includes aggregate research results only. The desktop workspace retains private searches and accepted collections locally.

Version 0.19.0 adds recording coverage, grouped alert counts, projected center matches, search speed and two GPU workloads. The interactive results use the reviewed aggregate summary in src/release19.json. The two additional drives use a camera-only evaluation with projected labels. Keep it separate from the earlier synchronized tests.

[Open the public site](https://isaac-rnd.github.io/junction-lidar-site/)

This repository contains the React product page, synthetic playback and field guide. The native application is private. All scene geometry is generated locally in `src/cloud.js`. The demo uses no recordings, engine binaries, weights or external requests.

## Earlier studies

v0.18.0 adds a [temporal review dashboard](https://isaac-rnd.github.io/junction-lidar-site/#benchmarks) with input and class controls. It compares the same six KITTI presence windows before and after grouping. A separate million-event test used generated camera, geometry and text vectors. No study of human savings was performed. The desktop guide covers incremental indexing and model checks.

## v0.17.0

v0.17.0 adds a [paired beacon comparison](https://isaac-rnd.github.io/junction-lidar-site/#benchmarks), a plain English search example, the million-vector benchmark, paired temporal alerts and three one-minute offscreen checks. The site reports research aggregates and runs the synthetic queue locally. The desktop workflow accepts paired pilot reports. The site accepts no customer data.

## Previous release

v0.16.0 adds an interactive comparison of three real SQLite searches over ten million generated metadata intervals, a camera similarity walkthrough, two perception audits and live offscreen timings. The dashboard switches between recorded results. No recordings, learned parameters or review decisions are included. The desktop product runs image retrieval locally. Its 30-minute on-screen target remains unverified. See the [comparison](https://isaac-rnd.github.io/junction-lidar-site/#benchmarks).

## Develop

The v0.15.0 search demo accepts a small English grammar with 2–5 clips, a pedestrian or cyclist filter and a gap from 0 to 2 seconds. Frequency is computed after filtering. The demo runs entirely in the browser. The Windows application also supports distance and tracking filters, GPU batch processing and reviewed regression manifests.

The current measurements in `src/Findings.jsx` are selected aggregates from the private release. Search uses a synthetic million-interval library. Mining uses three real KITTI sequences. The detector evaluation uses a subset of [AHRV](https://doi.org/10.5281/zenodo.22914618) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with [the authors' paper](https://www.mdpi.com/2306-5729/11/11/304). No v0.15.0 on-screen performance claim is supported.

The queue uses 21 fictional encounters on eight drives. Switch to drive order to compare coverage at a fixed budget. The browser example illustrates the workflow with a simplified set of features. No inference runs in the browser. The public summary in `src/v14.json` contains selected aggregate search, GPU worker and detection measurements. The prior v0.13.0 display test is historical. No on-screen v0.14.0 result is available.

The tour includes a synthetic lane exercise with an adjustable barrier position, lane width and missing scan. The four synthetic scenes support filtering, review and CSV export. The pilot checklist and calculator use local, illustrative inputs. The site sends no telemetry and stores no user information.

The native measurements in `src/measures.json` come from the engine release’s aggregate report generator. The application submission rate, foreground coverage and partial display latency are distinct. The run did not verify continuous 60 FPS. The field guide includes equipment comparisons on two image samples, live road-user tradeoffs, short imported-clip checks and an independent review protocol.

Use Node 22.19 or a compatible newer version, then run `npm ci` and `npm run dev`. Edit the page and documentation in `src/main.jsx` and styles in `src/style.css`.

## Publish

Run `npm run build` and `npm run preview`. Check playback, keyboard navigation, responsive layout and all documentation links. Review the generated files under `docs/` and commit them with the source on main. GitHub Pages serves that folder at the project URL. The build uses relative links and checks for missing assets and recording formats. Review the staged files manually as well.

Manrope and IBM Plex Mono are bundled with their licenses in `public/`. The historical display results on the page describe a native foreground benchmark. They do not measure the synthetic canvas demo.
