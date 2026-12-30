# Abdulrehman Syed · Software Developer | Applied AI & Web Engineering

[Visit the portfolio](https://abdulrehman-syed.github.io/portfolio/)

The site is a static build served by GitHub Pages. Run `python3 -m http.server 8000` in this directory and visit http://localhost:8000.

- [LineCheck](https://github.com/AbdulRehman-Syed/LineCheck) · Local invoice reconciliation with product matching and manual review.
- [Apex Dental](https://github.com/AbdulRehman-Syed/Apex-Dental) · A local intent classifier and simulated appointment flow.
- [Fold](https://github.com/AbdulRehman-Syed/Fold) · TypeScript library with search and backup validation.
- [Ledger](https://github.com/AbdulRehman-Syed/Ledger) · Interactive cash flow and budget reports.
- [Daylight](https://github.com/AbdulRehman-Syed/Daylight) · City lookup, local conditions and a five-day forecast.

## [Interactive demos](https://abdulrehman-syed.github.io/portfolio/#lab)

[Compare invoice lines](https://abdulrehman-syed.github.io/portfolio/#demo-linecheck) using three sample quantities and prices. Try a question in [Apex Dental](https://abdulrehman-syed.github.io/portfolio/#demo-apex), search the four bundled [Fold snippets](https://abdulrehman-syed.github.io/portfolio/#demo-fold), test an expense in [Ledger](https://abdulrehman-syed.github.io/portfolio/#demo-ledger) or explore an illustrative day in [Daylight](https://abdulrehman-syed.github.io/portfolio/#demo-daylight). Switch projects with the arrow keys, Home or End. The previews run locally and keep their state while you switch tabs. The [demo module](demos.js) uses sample amounts in cents and a fixed hourly temperature series. Open the full Daylight app for a live forecast.

## Implementation

The [WebGL renderer](sculpture.js) builds a parametric mesh and shades it in real time. Three selectable shapes respond to pointer movement. Rendering stops offscreen and when the tab is hidden. Reduced motion starts paused. Browsers without WebGL use the 2D canvas renderer to project the same curves as moving particles. A WebP image is the final fallback.

The [Apex explorer](studio.js) runs the same classifier as [the clinic demo](https://github.com/AbdulRehman-Syed/Apex-Dental/blob/main/js/intent.js). Keep the local copy of intent.js in sync when updating training examples. The interface shows similarity values before booking rules.

The self-hosted fonts are licensed under the SIL Open Font License. See the individual notices in fonts/. The landscape and clinic portrait are AI-generated.

## Motion and accessibility

The opening scene layers a hand-coded Canvas flock and SVG orbit over a compressed landscape. Pause the scene with its lower-right control. Scroll into a project to reveal the preview, or replay the interaction with its button. Daylight switches between illustrative daytime and nighttime values. For real forecasts, open the project.

The self-hosted [Motion](https://github.com/motiondivision/motion) bundle contains animate, stagger and inView from motion@12.43.0. See [third-party notices](vendor/LICENSE.txt). CSS and native HTML keep project links, notes and content usable without Motion. With reduced motion enabled, the scene and 3D sculpture start paused and the project previews skip their entrances.
