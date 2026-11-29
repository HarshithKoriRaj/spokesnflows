# Milestone 4: Second Draft

Team 2 — Harshith Kori Raj (hk4488) and Lakshmi Hukunda Raju (lh4140)

This directory contains the Milestone 4 second-draft report and D3 implementation for **Spokes & Flows**.

## Open the project

From the repository root, start a local static server:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/milestone4/index.html`.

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

The full detailed disclosure appears in `index.html`. In summary, Claude and GitHub Copilot/MAI Code 2 Flash assisted with initial scripts, chart mockups, code scaffolds, and drafting. The team reviewed all data transformations and findings, selected final encodings, tested the visualizations, and owns the final interpretation and submission decisions.
