# Milestone 4: Second Draft

Team 2 — Harshith Kori Raj (hk4488) and Lakshmi Hukunda Raju (lh4140)

This directory contains the Milestone 4 second-draft report and D3 implementation for **Spokes & Flows**.

## Open the project

Public repository: https://github.com/HarshithKoriRaj/spokesnflows

From the repository root, start a local static server:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/milestone4/index.html`. If port 8000 is occupied, stop the existing server or choose another port, for example `python3 -m http.server 8123`.

GitHub also shows `milestone4/index.html` as source; a static server or hosted page is needed to execute the D3 JavaScript and CSV loading.

## Contents

- `index.html` — report, question sections, findings, contributions, and AI disclosure
- `charts.js` — D3 visualizations and interactions
- `styles.css` — responsive, accessible styling

## D3 data sources

The page reads processed CSV files from `../../data/processed` relative to this directory:

- `hourly_profile.csv`
- `station_hour.csv`
- `stations.csv`
- `od_nta.csv`
- `daily.csv`
- `distance_hist.csv`

## Interactions

- Q1: hover individual heatmap cells for exact trips-per-day values
- Q2: change weekday/weekend and hour; select a station to see arrivals and departures by hour
- Q3: switch periods and optionally show borough-crossing flows only
- Q4: filter by January, July, October, or all three months; hover for date and underlying counts
- Q5: hover normalized distance bins

## Milestone records

Milestone 2 remains in `report/milestone2.tex` and `report/milestone2.pdf`. Milestone 3 remains in `milestone3/`.

## AI disclosure

The full disclosure appears in `index.html`. In summary, Claude (Anthropic) and GitHub Copilot/MAI Code 2 Flash assisted with initial scripts, chart mockups, code scaffolds, and drafting. The repository does not record a specific Claude model version such as Opus, so no Claude model name should be added unless the team verifies it from chat history. The team reviewed all data transformations and findings, selected final encodings, tested the visualizations, and owns the final interpretation and submission decisions.
