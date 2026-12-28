# Abdulrehman Syed · Software Developer | Applied AI & Web Engineering

[Visit the portfolio](https://abdulrehman-syed.github.io/portfolio/?v=dual)

The site is a static build served by GitHub Pages. Run `python3 -m http.server 8000` in this directory and visit http://localhost:8000.

- [Apex Dental](https://github.com/AbdulRehman-Syed/apex-ai-chatbot) · A local intent classifier and simulated appointment flow.
- [Fold](https://github.com/AbdulRehman-Syed/code-snippet-manager) · TypeScript library with search and backup validation.
- [Ledger](https://github.com/AbdulRehman-Syed/personal-finance-dashboard) · Interactive cash flow and budget reports.
- [Daylight](https://github.com/AbdulRehman-Syed/weather-app) · City lookup, local conditions and a five-day forecast.

## Implementation

The [WebGL renderer](sculpture.js) builds a parametric mesh and shades it in real time. Three selectable shapes respond to pointer movement. Rendering stops offscreen and when the tab is hidden. Reduced motion starts paused. Browsers without WebGL use the 2D canvas renderer to project the same curves as moving particles. A WebP image is the final fallback.

The [Apex explorer](studio.js) runs the same classifier as [the clinic demo](https://github.com/AbdulRehman-Syed/apex-ai-chatbot/blob/main/js/intent.js). Keep the local copy of intent.js in sync when updating training examples. The interface shows similarity values before booking rules.

The self-hosted fonts are licensed under the SIL Open Font License. See the individual notices in fonts/. The clinic portrait is AI-generated.
