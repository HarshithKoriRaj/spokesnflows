# Spokes & Flows: How New York Moves on Citi Bike

Team 2, CS-GY 6313 B Information Visualization (Fall 2026, NYU Tandon)
Harshith Kori Raj (hk4488) · Lakshmi Hukunda Raju (lh4140)

We look at 11.8 million Citi Bike trips from January, July and October 2025 and ask one main question:
**where does the system struggle, and when?** The views show when people ride, which stations lose or gain
bikes through riders' trips at each hour, where those trips come from, and how much the weather matters.
The intended reader is someone planning the network (for example NYC DOT or a community board deciding
where to add docks).

## Final deliverables

| Deliverable | Where |
|-------------|-------|
| Interactive D3 dashboard (final) | [`final/index.html`](final/index.html), see [how to view it](#2-view-the-final-visualizations) |
| Poster (36 × 24 in, digitized) | [`poster/poster.pdf`](poster/poster.pdf) · source [`poster/poster.html`](poster/poster.html) |
| Summary write-up | [`report/final_writeup.pdf`](report/final_writeup.pdf) (source [`report/final_writeup.html`](report/final_writeup.html)) |
| Data pipeline | [`scripts/download.py`](scripts/download.py), [`scripts/build.py`](scripts/build.py) |
| Visualization code | [`final/charts.js`](final/charts.js) (D3), [`scripts/figures.py`](scripts/figures.py) (poster and write-up figures) |

## Questions and answers

| # | Question | Short answer |
|---|----------|--------------|
| Q1 | When do people ride, and how do members and casual riders differ? | Members (83% of trips) peak at 08:00 and 17:00 on weekdays; casual riders peak on Saturday afternoons. |
| Q2 | Where and when do stations gain or lose bikes through trips (net trips per dock)? | By 11:00 on a weekday, 219 stations swing by at least half their docks. Residential Manhattan drains while Midtown, Tribeca and the Navy Yard fill. Most of the swing clears by midnight. |
| Q3 | Which neighborhood-to-neighborhood trips are most common at different times of day? | Short one-way hops into Midtown in the AM peak (Chelsea → Flatiron ≈240/day), reversed in the PM peak; only 9–10% of trips cross a borough line. |
| Q4 | How much do weather and season change ridership? | July averages 2.3× January's ridership. Within a month, days with ≥0.25 in of rain run at 74% of normal. |
| Q5 (optional) | Do e-bike trips differ from classic-bike trips? | E-bikes carry 71% of trips; members' median e-bike trip is 54% longer. |

Net flow is a **trip** measure (arrivals minus departures). It does not show whether a station was actually
empty or full, because staff rebalancing trips are not in the public data.

## Repository layout

```
scripts/download.py     downloads every dataset into data/raw/
scripts/build.py        converts trips to Parquet, cleans them in DuckDB, writes the processed tables
scripts/figures.py      draws the static poster / write-up figures from data/processed/
data/raw/               downloaded files (NOT committed, ~2.3 GB; see "Data sources")
data/interim/           Parquet copies of the trips + DuckDB working file (NOT committed)
data/processed/         small CSV tables the visualizations read (committed, ~10 MB)
final/                  final interactive D3 dashboard + presentation notes
poster/                 poster (PDF, HTML source, preview) and figures/
report/                 Milestone 2 report (LaTeX + PDF) and the final summary write-up (HTML + PDF)
milestone3/, milestone4/ earlier D3 drafts, kept unchanged
sketches/               our hand-drawn sketches (q1.jpg ... q5.jpg) and a short description of each
```

## 1. Run the data processing pipeline

Needs Python 3.9+, about 8 GB of RAM and 4 GB of free disk space. Tested with DuckDB 1.5.6 and 2.0.

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

python scripts/download.py     # Jan, Jul, Oct 2025 trips + station, neighborhood and weather files -> data/raw/
python scripts/build.py        # about a minute; writes data/processed/ and report/tables/
python scripts/figures.py      # optional: redraws poster/figures/ (SVG + 300-dpi PNG)
```

`build.py` converts each trip zip in `data/raw/trips/` to Parquet once (cached in `data/interim/parquet/`) and then
uses every Parquet file there. To use different months, run `python scripts/download.py --months ...` and rerun
`build.py`; for a year other than 2025, pass `--year` to both scripts. Rerunning on the same files gives identical
output. You do **not** need to run the pipeline to view the visualizations: the processed tables are committed.

## 2. View the final visualizations

The dashboard loads CSV files with `fetch`, so it must be served over HTTP (opening the file directly does not work):

```bash
# from the repository root
python3 -m http.server 8000
```

Then open **http://localhost:8000/final/index.html**. Use a different port (e.g. `8123`) if 8000 is busy.
The poster and summary write-up are plain PDFs: [`poster/poster.pdf`](poster/poster.pdf) and
[`report/final_writeup.pdf`](report/final_writeup.pdf).

To rebuild the PDFs after editing their HTML sources (uses Google Chrome in headless mode):

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --no-pdf-header-footer --print-to-pdf=poster/poster.pdf "file://$PWD/poster/poster.html"
"$CHROME" --headless=new --no-pdf-header-footer --print-to-pdf=report/final_writeup.pdf "file://$PWD/report/final_writeup.html"
```

The poster PDF is vector, 36 × 24 in, in RGB. Most print shops convert to CMYK on intake. If yours asks for a CMYK
file, convert it with Acrobat ("Convert Colors") or Ghostscript.

## 3. Previous milestones

Each milestone is kept in its own folder and also tied to the commit that was submitted.

| Milestone | Files | Commit |
|-----------|-------|--------|
| Milestone 2: data pipeline, processed tables, report, sketches | [`report/milestone2.pdf`](report/milestone2.pdf), [`report/milestone2.tex`](report/milestone2.tex), [`sketches/`](sketches/), [`milestones/milestone2.md`](milestones/milestone2.md) | `417d619` (2 Nov 2026) |
| Milestone 3: first D3 draft | [`milestone3/index.html`](milestone3/index.html), [`milestones/milestone3.md`](milestones/milestone3.md) | `456d5eb` (14 Nov 2026) |
| Milestone 4: second D3 draft | [`milestone4/index.html`](milestone4/index.html) | `cd5041a` (29 Nov 2026) |
| Final: dashboard, poster, write-up | [`final/`](final/), [`poster/`](poster/), [`report/final_writeup.pdf`](report/final_writeup.pdf) | latest commit on `main` |

The repository uses a single branch, `main`. To see a milestone exactly as submitted, check out its commit
(for example `git checkout 456d5eb`), then run `git checkout main` to return.

## Data sources

| Dataset | Published by | Link | File we use |
|---------|--------------|------|-------------|
| Citi Bike trip histories, Jan / Jul / Oct 2025 (NYC) | Lyft / Citi Bike | [System data page](https://citibikenyc.com/system-data) · [file index](https://s3.amazonaws.com/tripdata/index.html) | `202501-citibike-tripdata.zip`, `202507-…zip`, `202510-…zip` → `data/raw/trips/` |
| Station capacity (GBFS `station_information`) | Lyft / Citi Bike | [GBFS feed index](https://gbfs.citibikenyc.com/gbfs/2.3/gbfs.json) | `data/raw/station_information.json` (current snapshot, downloaded Nov 2026) |
| 2020 Neighborhood Tabulation Areas | NYC Dept. of City Planning, via NYC Open Data | [NYC Open Data](https://data.cityofnewyork.us/d/9nt8-h7nd) | `data/raw/nta2020.geojson` (Export → GeoJSON) |
| Daily weather, Central Park (GHCND:USW00094728) | NOAA NCEI | [Station page](https://www.ncei.noaa.gov/cdo-web/datasets/GHCND/stations/GHCND:USW00094728/detail) · [CSV for 2025](https://www.ncei.noaa.gov/access/services/data/v1?dataset=daily-summaries&stations=USW00094728&startDate=2025-01-01&endDate=2025-12-31&dataTypes=TMAX,TMIN,PRCP,SNOW&units=standard&format=csv) | `data/raw/weather_central_park_2025.csv` |

**Access restrictions.** Every source is public, and none needs an API key or an account. The **raw files are not
in this repository** because they are too large (about 2.3 GB of trip zips, plus Parquet copies). Get them from the
sources above with `python scripts/download.py`. If a download is blocked on your network, open the links in a
browser and save each file under the name in the last column. The **processed tables in `data/processed/` are
committed** (about 10 MB), so the dashboard, poster figures and write-up can be reproduced without downloading
anything. The GBFS capacity feed is live, so a fresh download gives today's dock counts, not the November 2026
snapshot we used. Citi Bike data is used under the
[NYCBS Data Use Policy](https://www.citibikenyc.com/data-sharing-policy).

### Processed tables (`data/processed/`)

| File | One row is | Rows | Used by |
|------|------------|------|---------|
| `hourly_profile.csv` | day of week × hour × rider type | 336 | Q1 |
| `station_hour.csv` | station × weekday/weekend × hour: departures, arrivals and net per day, net per dock, cumulative net per dock | 109,056 | Q2 |
| `stations.csv` | station: name, location, docks, neighborhood, borough, first seen | 2,272 | Q2, Q3 |
| `od_nta.csv` | start neighborhood × end neighborhood × period, with borough and East River flags | 32,019 | Q3 |
| `daily.csv` | day: trips by rider and bike type, weather, holiday flag | 93 | Q4 |
| `bike_type_summary.csv`, `distance_hist.csv` | bike type × rider type; distance histogram | 4 / 66 | Q5 |
| `data_quality.csv` | counts for every cleaning check | 24 | report |

**Cleaning rules:**

- Keep trips that start in the downloaded months.
- Drop trips longer than 3 hours. The operator already removes trips under 60 seconds.
- Drop trips to or from Citi Bike's own depots, workshops and test docks (about 2,800 trips).
- Fix station IDs written two ways (e.g. `7154.1` and `7154.10`, or a trailing `_`) so each dock has one ID.
- Group public holidays with weekends.
- Trips with no end station (0.26% of cleaned trips, almost none with end coordinates) are kept for Q1 and Q4 and
  left out of the station and neighborhood views.
- 66 Jersey City / Hoboken stations reached from NYC are left off the map.
- Stations with no dock data (63 in NYC) are kept and shown as "no data".
- In `distance_hist.csv` the last bin, 8, means 8 km or more.

## Team contributions

| Phase | Harshith Kori Raj | Lakshmi Hukunda Raju |
|-------|-------------------|----------------------|
| Milestone 2 | Primary: data pipeline, cleaning logic, technical review | Co-owner: report narrative, hand-drawn sketches, verification |
| Milestone 3 | Co-owner: D3 implementation, feedback revisions | Primary: D3 first-draft write-up, repository organization, README |
| Milestone 4 | Primary: D3 second draft, data validation, technical review | Co-owner: findings, milestone records, editing |
| Final | Shared equally: final dashboard findings, poster, write-up, README, presentation | Shared equally |

## AI disclosure

**Models and who used them.** Both team members (Harshith Kori Raj and Lakshmi Hukunda Raju) used **Claude Opus 5.5**
(Anthropic, in chat and through Claude Code) and **GitHub Copilot / MAI Code 2 Flash** (inline code completion in the
editor). Copilot was used only for code completion. All text drafting, number computation and multi-file code changes
below were done with Claude. Shares are qualitative estimates; we did not track exact usage.

| Area and files | What AI did | What the team did | Kept or revised | How we checked |
|----------------|-------------|-------------------|-----------------|----------------|
| **Data processing**: `scripts/download.py`, `scripts/build.py` | Claude drafted both scripts, including the DuckDB SQL for trip filters, station-ID merging, capacity join (by ID, then within 75 m), neighborhood spatial join, period buckets and cumulative net per dock. Copilot completed lines during edits. | Chose the datasets and months; set every cleaning rule and threshold; reviewed and ran all code. | Most code AI-drafted and kept after review; rules and parameters are ours. | Re-ran the pipeline; compared row counts with the raw files (cleaning table below); checked sample stations by hand (M2 report). |
| **Sketches**: `sketches/q1–q5.jpg` | Claude made static reference mockups from processed data. These were not submitted, and no mockup code went into the dashboard. | Drew every submitted sketch by hand. | Fully human-made. | n/a |
| **Dashboard code**: `milestone3/`, `milestone4/`, `final/charts.js`, `final/styles.css` | Claude drafted the D3 code in all submitted charts (Q1 heatmaps, Q2 ranking and station profile, Q3 pair ranking, Q4 scatter, Q5 histogram), the controls (hour slider, day type, period, month, station selector, filters, example buttons) and the layout/CSS. In the final phase Claude Code made the M4-feedback fixes (Q3 filter, Q2 cumulative ranking and worked example, tooltip position). | Chose every chart type, encoding, colour role and control; asked for and reviewed each revision. | Largely AI-written code, kept after review with targeted fixes. | Ran the page locally, used every control, compared tooltip values with the CSVs. |
| **Dashboard text**: `final/index.html` | Problem and context: Claude rewrote our Milestone 1–2 problem statement for the page. Answers ("what to look at", "answer", "why", "for planners"), synthesis and limitations: Claude Code computed the numbers from `data/processed/` and drafted the text. | Wrote the original problem statement, audience and questions (M1–M2); supplied contributions; edited and approved every answer and recommendation. | Drafted text kept with edits; numbers kept only after checking. | Re-computed each number from the processed tables and matched it with the chart tooltips. |
| **Poster**: `poster/`, `scripts/figures.py` | Claude Code drafted the figure script, poster layout and first-draft panel text. | Chose the findings and figures shown; reviewed wording and numbers; printing. | Mostly AI-drafted, edited by the team. | Numbers checked against the dashboard. |
| **Summary write-up**: `report/final_writeup.pdf` | §1 Problem space, §3 Answers and conclusions, §5 AI disclosure: drafted by Claude Code from our framing and account. §2 Questions and §4 Workload: AI only formatted the team's content. | Wrote the questions and workload split; edited and approved all sections. | Drafted sections kept with edits. | Same number checks as the dashboard. |
| **README and Milestone 2 report**: `README.md`, `report/milestone2.tex` | Claude drafted README sections (run instructions, data tables, milestone list) and parts of the M2 report text; Claude Code restructured the final README. | Wrote and edited the M2 narrative; supplied data-access facts and contributions. | Drafted text kept with edits. | Paths and commands checked against the repository. |

**Purpose.** We used AI to speed up implementation (code and layout), draft text and compute summary statistics. The
team set the scope, audience and questions, chose the visual encodings, reviewed and corrected all AI output, checked
the data and numbers, and made every final interpretation and submission decision. The poster carries a short version
of this statement and points here for the full one.
