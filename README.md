# CriteriaLoop Studio for the web

This repository serves the browser planner at https://criterialoop.github.io/. It uses the eight stages, built-in exercises, profile presets, pilot formula and plan schema of [CriteriaLoop](https://github.com/criterialoop/criterialoop) at 9bfee07. The local engine remains responsible for validation, execution, approvals and reports.

## Using the planner

Open the site or serve this directory over HTTP. Edit the example or start a blank draft. Use the case bank to select the two built-in exercises. Drafts stay in this browser's local storage. Avoid secrets and confidential prompts. Clearing browser data removes drafts.

Download a plan and follow **Yerel Studio** to copy the JSON file into the local workspace's .designs directory. The local app loads plan-*.json files as drafts. Verify the model profiles, budget and prompts before starting work. This website never launches agents, calls a judge or connects to a local server.

## Maintenance

- index.html, style.css and mark.svg define the browser interface and symbol.
- studio-core.js adapts local Studio helpers and steps and includes aggregated per-scenario counts from the engine's frozen validation sets. These are synthetic diagnostics.
- studio.js contains the editor, pilot estimates and version 2 plan export. workspace.js handles navigation, storage, transfer instructions and history.
- Verify the standard and full pilot counts, a downloaded plan with the engine's load_draft and Plan validators, mobile navigation and the production URL after changes.
- Pages deploys the root of main. No build or remote dependencies are required. Keep private data and credentials out of this repository.

See LICENSE and LICENSE-STUDIO for upstream notices.
