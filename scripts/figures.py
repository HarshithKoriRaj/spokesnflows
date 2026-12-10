"""Static figures for the poster and final write-up.

Reads data/processed/*.csv (and, if present, data/raw/nta2020.geojson for map outlines)
and writes SVG + 300-dpi PNG files to poster/figures/.

    python scripts/figures.py
"""
from pathlib import Path
import json

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap, TwoSlopeNorm
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
P = ROOT / "data" / "processed"
OUT = ROOT / "poster" / "figures"
OUT.mkdir(parents=True, exist_ok=True)

# Palette (validated reference palette, light mode)
BLUE, ORANGE, AQUA = "#2a78d6", "#eb6834", "#1baf7a"
RED = "#e34948"
INK, INK2, GRID, MID = "#0b0b0b", "#52514e", "#e4e3df", "#f0efec"
DIVERGE = LinearSegmentedColormap.from_list("div", ["#b8322f", RED, "#f3b5b4", MID, "#9ec5f4", BLUE, "#184f95"])

plt.rcParams.update({
    "font.family": "sans-serif",
    "font.sans-serif": ["Helvetica Neue", "Helvetica", "Arial", "DejaVu Sans"],
    "font.size": 16, "axes.edgecolor": GRID, "axes.labelcolor": INK2, "axes.titlesize": 18,
    "axes.labelsize": 16, "xtick.labelsize": 15, "ytick.labelsize": 15, "legend.fontsize": 15,
    "axes.titleweight": "bold", "axes.titlecolor": INK, "xtick.color": INK2, "ytick.color": INK2,
    "axes.spines.top": False, "axes.spines.right": False, "axes.grid": True, "grid.color": GRID,
    "grid.linewidth": 0.8, "axes.axisbelow": True, "legend.frameon": False, "svg.fonttype": "none",
})


def save(fig, name):
    fig.savefig(OUT / f"{name}.svg", bbox_inches="tight")
    fig.savefig(OUT / f"{name}.png", dpi=300, bbox_inches="tight")
    plt.close(fig)
    print("wrote", name)


def q1():
    h = pd.read_csv(P / "hourly_profile.csv")
    h["wk"] = np.where(h.day_name.isin(["Saturday", "Sunday"]), "Weekend", "Weekday")
    prof = h.groupby(["wk", "rider_type", "hour"]).trips_per_day.mean().reset_index()
    fig, axes = plt.subplots(1, 2, figsize=(5.9, 5.0), sharey=True)
    for ax, wk in zip(axes, ["Weekday", "Weekend"]):
        for rt, c, lab in [("member", BLUE, "Members"), ("casual", ORANGE, "Casual")]:
            d = prof[(prof.wk == wk) & (prof.rider_type == rt)]
            ax.plot(d.hour, d.trips_per_day, color=c, lw=2.2)
            last = d[d.hour == 21].trips_per_day.iloc[0]
            ax.text(21.4, last, lab, color=INK2, va="center", fontsize=15)
        ax.set_title(wk, loc="left")
        ax.set_xticks(range(0, 24, 6)); ax.set_xticklabels(["0h", "6h", "12h", "18h"])
        ax.set_xlim(0, 30); ax.set_xlabel("Hour of day")
    axes[0].set_ylabel("Trips per day"); axes[0].set_ylim(0, 14500); axes[0].set_yticks([0, 4000, 8000, 12000])
    axes[0].yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, _: f"{v/1000:.0f}k" if v else "0"))
    axes[0].annotate("08:00\n≈9.6k/day", xy=(8, 9618), xytext=(0.5, 11000), fontsize=14, color=INK,
                     arrowprops=dict(arrowstyle="-", color=INK2, lw=0.8))
    axes[0].annotate("17:00 ≈11.5k/day", xy=(17, 11478), xytext=(10.5, 13000), fontsize=14, color=INK,
                     arrowprops=dict(arrowstyle="-", color=INK2, lw=0.8))
    save(fig, "q1_profiles")


def q2():
    sh = pd.read_csv(P / "station_hour.csv", dtype={"station_id": str})
    st = pd.read_csv(P / "stations.csv", dtype={"station_id": str})
    x = sh[(sh.day_type == "weekday") & (sh.hour == 10)].merge(st, on="station_id")
    x = x[x.cum_net_per_dock.notna() & x.borough.notna()]

    # Map
    fig, ax = plt.subplots(figsize=(4.7, 5.9))
    geo = ROOT / "data" / "raw" / "nta2020.geojson"
    if geo.exists():
        for f in json.loads(geo.read_text())["features"]:
            g = f["geometry"]
            polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
            for poly in polys:
                r = np.array(poly[0])
                ax.fill(r[:, 0], r[:, 1], facecolor="#f7f7f5", edgecolor="#d6d5d0", lw=0.35, zorder=0)
    x = x.reindex(x.cum_net_per_dock.abs().sort_values().index)
    norm = TwoSlopeNorm(vmin=-1, vcenter=0, vmax=1)
    sc = ax.scatter(x.lng, x.lat, c=x.cum_net_per_dock.clip(-1, 1), cmap=DIVERGE, norm=norm,
                    s=6 + 30 * x.cum_net_per_dock.abs().clip(0, 1.5), lw=0.3, edgecolor="white", zorder=2)
    ax.set_xlim(-74.05, -73.86); ax.set_ylim(40.64, 40.86)
    ax.set_aspect(1 / np.cos(np.radians(40.75)))
    ax.set_xticks([]); ax.set_yticks([]); ax.grid(False)
    for s in ax.spines.values(): s.set_visible(False)
    for lab, lo, la in [("Midtown", -73.985, 40.757), ("East Village", -73.982, 40.726),
                        ("Upper West Side", -73.975, 40.789), ("Tribeca", -74.013, 40.718),
                        ("Navy Yard", -73.968, 40.700)]:
        left = lab == "Tribeca"
        ax.annotate(lab, (lo, la), xytext=(-8 if left else 8, 0), textcoords="offset points", fontsize=14, color=INK,
                    fontweight="bold", va="center", ha="right" if left else "left",
                    path_effects=[matplotlib.patheffects.withStroke(linewidth=3, foreground="white")])
    cb = fig.colorbar(sc, ax=ax, orientation="horizontal", fraction=0.035, pad=0.02, ticks=[-1, 0, 1])
    cb.ax.set_xticklabels(["−1 lost", "0", "+1 gained"])
    cb.set_label("Net trips per dock by 11:00, weekday", color=INK2)
    cb.outline.set_visible(False)
    save(fig, "q2_map")

    # Ranked bars
    r = pd.concat([x.nsmallest(5, "cum_net_per_dock"), x.nlargest(5, "cum_net_per_dock")]).sort_values("cum_net_per_dock")
    fig, ax = plt.subplots(figsize=(7.2, 5.0))
    ax.barh(r.name, r.cum_net_per_dock, color=np.where(r.cum_net_per_dock < 0, RED, BLUE), height=0.66)
    ax.tick_params(axis="y", labelsize=16)
    ax.axvline(0, color=INK2, lw=0.8)
    ax.set_xlabel("Net trips per dock by 11:00 (weekday)"); ax.grid(axis="y", visible=False)
    for i, v in enumerate(r.cum_net_per_dock):
        ax.text(v + (0.05 if v > 0 else -0.05), i, f"{v:+.2f}", va="center", ha="left" if v > 0 else "right",
                fontsize=15, color=INK2)
    ax.set_xlim(-1.5, 3.8)
    ax.set_title("Biggest losers and gainers by 11:00", loc="left")
    save(fig, "q2_rank")


def q3():
    od = pd.read_csv(P / "od_nta.csv")
    od["cross"] = od.crosses_borough.astype(str) == "True"
    d = od[(od.period == "weekday_am_peak") & (od.start_nta != od.end_nta)].nlargest(7, "trips_per_day")
    gp = od[(od.period == "weekday_am_peak") & od.cross].nlargest(1, "trips_per_day")
    d = pd.concat([d, gp]).iloc[::-1]
    short = lambda s: s.replace("Midtown South-Flatiron-Union Square", "Flatiron–Union Sq") \
        .replace("Midtown-Times Square", "Times Square").replace("Chelsea-Hudson Yards", "Chelsea–Hudson Yds") \
        .replace("Long Island City-Hunters Point", "Long Island City").replace("Financial District-Battery Park City", "Financial District") \
        .replace("East Midtown-Turtle Bay", "East Midtown").replace("Upper West Side-Lincoln Square", "Lincoln Square") \
        .replace("SoHo-Little Italy-Hudson Square", "SoHo").replace("Murray Hill-Kips Bay", "Murray Hill").replace("Tribeca-Civic Center", "Tribeca")
    tiny = lambda s: short(s).replace("Chelsea–Hudson Yds", "Chelsea").replace("Flatiron–Union Sq", "Flatiron") \
        .replace("Long Island City", "LIC").replace("Greenwich Village", "Greenwich Vil.")
    labels = [f"{tiny(a)} to {tiny(b)}" for a, b in zip(d.start_nta_name, d.end_nta_name)]
    fig, ax = plt.subplots(figsize=(4.4, 5.0))
    ax.barh(labels, d.trips_per_day, color=np.where(d.cross, ORANGE, BLUE), height=0.66)
    ax.tick_params(axis="y", labelsize=16)
    ax.grid(axis="y", visible=False); ax.set_xlabel("Trips per weekday, 07:00–09:59")
    for i, v in enumerate(d.trips_per_day):
        ax.text(v + 3, i, f"{v:.0f}", va="center", fontsize=15, color=INK2)
    from matplotlib.patches import Patch
    ax.legend(handles=[Patch(color=BLUE, label="Same borough"), Patch(color=ORANGE, label="Crosses a borough")],
              loc="upper right", bbox_to_anchor=(1, -0.14), ncol=2, handlelength=1, columnspacing=0.8)
    ax.set_xlim(0, 280)
    ax.set_title("Busiest morning-peak pairs", loc="left")
    save(fig, "q3_flows")


def q4():
    d = pd.read_csv(P / "daily.csv")
    d["m"] = d.date.str[5:7].map({"01": "January", "07": "July", "10": "October"})
    d["pct"] = d.trips / d.groupby("m").trips.transform("mean") * 100
    cols = {"January": BLUE, "July": ORANGE, "October": AQUA}
    fig, (a, b) = plt.subplots(1, 2, figsize=(6.6, 4.3), gridspec_kw={"width_ratios": [1, 1.9], "wspace": 0.38})
    avg = d.groupby("m").agg(trips=("trips", "mean"), t=("tmax_f", "mean"))
    a.bar(avg.index, avg.trips, color=[cols[m] for m in avg.index], width=0.6)
    for i, (m, r) in enumerate(avg.iterrows()):
        a.text(i, r.trips + 3000, f"{r.trips/1000:.0f}k", ha="center", fontsize=14, color=INK)
    a.set_xticks(range(3)); a.set_xticklabels([f"{m[:3]}\n{r.t:.0f}°F" for m, r in avg.iterrows()])
    a.set_ylim(0, 180000); a.grid(axis="x", visible=False)
    a.yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, _: f"{v/1000:.0f}k" if v else "0"))
    a.set_title("By month", loc="left"); a.set_ylabel("Avg trips per day"); a.set_yticks([0, 50000, 100000, 150000])
    for m, g in d.groupby("m"):
        b.scatter(g.precip_in, g.pct, s=34, color=cols[m], label=m, edgecolor="white", lw=0.8)
    b.axhline(100, color=INK2, lw=0.8, ls="--")
    b.set_xlabel("Precipitation that day (in)"); b.set_ylabel("% of month average")
    b.set_title("By daily rain", loc="left"); b.legend(loc="upper right", title=None, handletextpad=0.2)
    lo = d.loc[d.pct.idxmin()]
    b.annotate("13 Oct: holiday + rain,\n40% of normal", xy=(lo.precip_in, lo.pct), xytext=(0.95, 56),
               fontsize=14, arrowprops=dict(arrowstyle="-", color=INK2, lw=0.8))
    save(fig, "q4_weather")


def q5():
    h = pd.read_csv(P / "distance_hist.csv")
    h["share"] = h.trips / h.groupby("rideable_type").trips.transform("sum") * 100
    fig, ax = plt.subplots(figsize=(5.0, 4.5))
    for t, c, lab in [("electric_bike", BLUE, "E-bike (71% of trips)"), ("classic_bike", ORANGE, "Classic bike")]:
        g = h[(h.rideable_type == t) & (h.dist_bin_km < 8)]
        ax.plot(g.dist_bin_km + 0.125, g.share, color=c, lw=2.2, label=lab)
    ax.set_xlabel("Straight-line trip distance (km)"); ax.set_ylabel("% of that bike type's trips")
    ax.set_xlim(0, 8); ax.legend(loc="upper right")
    ax.set_title("E-bike trips reach further", loc="left")
    save(fig, "q5_distance")


if __name__ == "__main__":
    import matplotlib.patheffects  # noqa: F401
    q1(); q2(); q3(); q4(); q5()
