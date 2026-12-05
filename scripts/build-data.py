"""Regenerate the MountValues datasets and image assets.

Usage:
    python scripts/build-data.py

The script is self-contained: it downloads the community mount sheet (XLSX,
because the CSV export does not include the embedded icons), extracts every
mount icon, converts it to a small WebP in ``public/mounts``, and rebuilds
``src/data/mounts.json`` + ``src/data/summary.json`` from the pipeline 2
artefacts in ``../svm_linear_model``.

Requirements: pandas, openpyxl, Pillow.
"""

from __future__ import annotations

import io
import json
import re
import sys
import tempfile
import unicodedata
import urllib.request
from collections import Counter
from pathlib import Path

import openpyxl
import pandas as pd
from PIL import Image

APP_DIR = Path(__file__).resolve().parent.parent
ROOT = APP_DIR.parent
DATA_DIR = APP_DIR / "src" / "data"
IMAGE_DIR = APP_DIR / "public" / "mounts"

PIPELINE = ROOT / "svm_linear_model" / "pipeline_2"
STATS_CSV = PIPELINE / "mount_value_stats.csv"
OBS_CSV = PIPELINE / "mount_value_observations.csv"
PIPELINE_SUMMARY = PIPELINE / "pipeline_2_summary.json"
METRICS_JSON = ROOT / "svm_linear_model" / "dist" / "metrics.json"

SHEET_XLSX_URL = (
    "https://docs.google.com/spreadsheets/d/"
    "1ETIx6osL5t39B1BHX3f8512t8r9bWvzL_XV_hY37zEQ/export?format=xlsx&gid=35534545"
)

CATEGORY_ORDER = [
    "Cash Shop (Permanent)",
    "Cash Shop (Limited)",
    "Grand / Anime",
    "Black Market",
    "Guild Battlepass",
    "Guild Season",
    "Spring / Easter",
    "Summer",
    "Halloween",
    "Holiday",
    "Valentines",
    "Superhero / Galactic",
    "Admin Abuse (AA)",
    "Merch Shop",
    "Special",
    "Uncatalogued",
]

# Manual matches for model names that do not normalize to a sheet name.
MANUAL_MATCHES = {
    "ogreindeer": "reindeer",
    "goldrhea": "goldenrhea",
    "ignis": "ignisfiredragon",
    "vane": "vaneaetherdragon",
}

# Value suffix (lowercase) -> multiplier in millions.
UNIT = {"k": 1e-3, "m": 1.0, "b": 1e3}


def norm(text: str) -> str:
    text = unicodedata.normalize("NFKD", str(text)).encode("ascii", "ignore").decode().lower()
    text = re.sub(r"\b(mount|the)\b", " ", text)
    return re.sub(r"[^a-z0-9]+", "", text)


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower() or "mount"


def parse_gold(text) -> float | None:
    if not isinstance(text, str):
        return None
    match = re.match(r"^\s*([\d.]+)\s*([kmb]?)\s*$", text, re.I)
    if not match:
        return None
    return float(match.group(1)) * UNIT[(match.group(2) or "m").lower()]


def download_sheet(target: Path) -> None:
    print(f"downloading sheet -> {target}")
    request = urllib.request.Request(SHEET_XLSX_URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(request, timeout=120) as response:
        target.write_bytes(response.read())
    print(f"  {target.stat().st_size / 1024 / 1024:.1f} MB")


def extract_sheet_items(xlsx: Path):
    """Return (items, images) where items carry the webp path that was written."""
    workbook = openpyxl.load_workbook(xlsx)
    sheet = workbook[workbook.sheetnames[0]]

    groups: list[tuple[int, str]] = []
    for col in range(0, sheet.max_column, 3):
        header = sheet.cell(row=1, column=col + 1).value
        if header:
            groups.append((col, str(header).strip()))

    images = {}
    for image in sheet._images:
        anchor = image.anchor
        images[(anchor._from.row + 1, anchor._from.col + 1)] = image

    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    items = []
    used_slugs: dict[str, int] = {}
    converted = 0

    for col, category in groups:
        for row in range(2, sheet.max_row + 1):
            name_raw = sheet.cell(row=row, column=col + 2).value
            meta_raw = sheet.cell(row=row, column=col + 3).value
            if not name_raw or not str(name_raw).strip():
                continue

            lines = [line.strip() for line in str(name_raw).replace("\r", "").split("\n") if line.strip()]
            display = lines[0]
            aliases = [line for line in lines[1:] if line not in {"-", "—"}]
            if display.strip().lower() == "name" and not images.get((row, col + 1)):
                continue

            slug = slugify(display)
            if slug in used_slugs:
                used_slugs[slug] += 1
                slug = f"{slug}-{used_slugs[slug]}"
            else:
                used_slugs[slug] = 1

            webp = None
            image = images.get((row, col + 1))
            if image is not None:
                webp = f"/mounts/{slug}.webp"
                with Image.open(io.BytesIO(image._data())) as bitmap:
                    bitmap = bitmap.convert("RGBA")
                    bitmap.thumbnail((360, 360), Image.LANCZOS)
                    bitmap.save(IMAGE_DIR / f"{slug}.webp", "WEBP", quality=88, method=6)
                converted += 1

            items.append(
                {
                    "name": display,
                    "aliases": aliases,
                    "category": category,
                    "meta": str(meta_raw).strip() if meta_raw else "",
                    "image": webp,
                    "row": row,
                }
            )

    print(f"sheet groups: {len(groups)} | items: {len(items)} | images converted: {converted}")
    return items


def build_lookup(items):
    """Group identical mounts across categories; return canonical lookup."""
    groups: dict[str, list[dict]] = {}
    for item in items:
        key = norm(item["name"])
        if key:
            groups.setdefault(key, []).append(item)

    canonical = {}
    for key, entries in groups.items():
        entries.sort(key=lambda entry: (entry["image"] is None, entry["row"]))
        first = dict(entries[0])
        first["categories"] = list(dict.fromkeys(entry["category"] for entry in entries))
        first["sources"] = list(dict.fromkeys(entry["meta"] for entry in entries if entry["meta"]))
        canonical[key] = first

    lookup = {}
    for entry in canonical.values():
        for candidate in [entry["name"], *entry["aliases"]]:
            key = norm(candidate)
            if key:
                lookup.setdefault(key, entry)
    return lookup


def build_breakdowns(observations: pd.DataFrame):
    breakdowns = {}
    valued = observations.dropna(subset=["value_gold_text"])
    for name, frame in valued.groupby("object_name"):
        counts = frame["value_gold_text"].value_counts()
        rows = [
            {"value": value, "count": int(count), "millions": parse_gold(value)}
            for value, count in counts.items()
        ]
        rows.sort(key=lambda row: (-row["count"], -(row["millions"] or 0)))
        rest = rows[8:]
        rows = rows[:8]
        if rest:
            rows.append(
                {
                    "value": f"+{len(rest)} nilai lain",
                    "count": int(sum(row["count"] for row in rest)),
                    "millions": None,
                }
            )
        breakdowns[name] = rows
    return breakdowns


def build_trends(observations: pd.DataFrame):
    trends = {}
    valued = observations.dropna(subset=["value_millions"])
    valued = valued[valued["value_millions"] > 0].copy()
    valued["month"] = valued["timestamp"].dt.strftime("%Y-%m")
    for name, frame in valued.groupby("object_name"):
        aggregated = frame.groupby("month")["value_millions"].agg(["median", "count"]).reset_index()
        trends[name] = [
            {
                "month": row["month"],
                "median": round(float(row["median"]), 6),
                "count": int(row["count"]),
            }
            for _, row in aggregated.sort_values("month").iterrows()
        ]
    return trends


def iso(value):
    if value is None or pd.isna(value):
        return None
    return str(value).replace(" ", "T")


def build_mounts(lookup, breakdowns, trends) -> list[dict]:
    stats = pd.read_csv(STATS_CSV)
    rows = []
    missing_images = []

    for _, record in stats.iterrows():
        name = record["object_name"]
        entry = lookup.get(MANUAL_MATCHES.get(norm(name), norm(name)))
        image = entry.get("image") if entry else None
        if not image:
            missing_images.append(name)

        dominant = record["dominant_value"]
        rows.append(
            {
                "id": slugify(name),
                "name": name,
                "sheetName": entry["name"] if entry else None,
                "aliases": entry["aliases"] if entry else [],
                "category": entry["categories"][0] if entry else "Uncatalogued",
                "categories": entry["categories"] if entry else ["Uncatalogued"],
                "sources": entry["sources"] if entry else [],
                "source": entry["meta"] if entry else "",
                "image": image,
                "nValues": int(record["n_values"]),
                "nMentions": int(record["n_mentions"]),
                "dominant": dominant,
                "dominantMillions": round(parse_gold(dominant) or 0.0, 6),
                "dominantCount": int(record["dominant_count"]),
                "dominantShare": round(float(record["dominant_share"]), 4),
                "median": record["median_value"],
                "medianMillions": round(float(record["median_millions"]), 6),
                "min": record["min_value"],
                "minMillions": round(float(record["min_millions"]), 6),
                "max": record["max_value"],
                "maxMillions": round(float(record["max_millions"]), 6),
                "latest": record["latest_value"],
                "latestDate": iso(record["latest_date"]),
                "oldest": record["oldest_value"],
                "oldestDate": iso(record["oldest_date"]),
                "daysSpan": None if pd.isna(record["days_span"]) else int(record["days_span"]),
                "changePct": None
                if pd.isna(record["latest_vs_oldest_pct"])
                else round(float(record["latest_vs_oldest_pct"]), 1),
                "referenceRaw": None if pd.isna(record["reference_value_raw"]) else str(record["reference_value_raw"]),
                "referenceMillions": None
                if pd.isna(record["reference_millions"])
                else round(float(record["reference_millions"]), 6),
                "vsReferencePct": None
                if pd.isna(record["median_vs_reference_pct"])
                else round(float(record["median_vs_reference_pct"]), 1),
                "inMountList": bool(record["matched_in_mount_list"]),
                "breakdown": breakdowns.get(name, []),
                "trend": trends.get(name, []),
            }
        )

    rows.sort(key=lambda row: (-row["dominantMillions"], -row["medianMillions"], row["name"]))
    print(f"mounts: {len(rows)} | with image: {sum(1 for row in rows if row['image'])}")
    print(f"without image: {sorted(set(missing_images))}")
    return rows


def build_summary(mounts: list[dict]) -> dict:
    base = json.loads(PIPELINE_SUMMARY.read_text(encoding="utf-8"))
    metrics = json.loads(METRICS_JSON.read_text(encoding="utf-8"))
    category_counts = Counter(mount["category"] for mount in mounts)
    dominant_counter = Counter(mount["dominant"] for mount in mounts)

    return {
        "generatedAt": base["created_at"],
        "totals": {
            "mounts": len(mounts),
            "messages": base["data"]["total_messages"],
            "relevant": base["data"]["relevant_messages"],
            "mentions": base["data"]["mount_mentions"],
            "observations": base["data"]["observations_with_value"],
            "withImage": sum(1 for mount in mounts if mount["image"]),
            "withReference": sum(1 for mount in mounts if mount["referenceMillions"] is not None),
            "dateMin": base["data"]["date_min"],
            "dateMax": base["data"]["date_max"],
            "inferenceSeconds": base["timing"]["inference_seconds"],
        },
        "model": {
            "name": "SVM Linear",
            "features": metrics["data"]["n_features"],
            "selectedFeatures": 5000,
            "testAccuracy": metrics["test"]["accuracy"],
            "testF1": metrics["test"]["f1_macro"],
            "testAuc": metrics["test"]["roc_auc"],
            # Cross-validation result from the pipeline 2 run (see docs/analysis/pipeline_2.md).
            "cvF1": 0.9369,
            "cvStd": 0.0041,
        },
        "topValues": [{"value": value, "count": int(count)} for value, count in dominant_counter.most_common(8)],
        "categories": [
            {"name": name, "count": category_counts[name]}
            for name in CATEGORY_ORDER
            if category_counts.get(name)
        ],
        "highlights": base["highlights"],
    }


def main() -> int:
    for path in (STATS_CSV, OBS_CSV, PIPELINE_SUMMARY, METRICS_JSON):
        if not path.exists():
            print(f"missing pipeline artefact: {path}", file=sys.stderr)
            return 1

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        xlsx = Path(tmp) / "mounts.xlsx"
        download_sheet(xlsx)
        items = extract_sheet_items(xlsx)

    lookup = build_lookup(items)
    observations = pd.read_csv(
        OBS_CSV,
        usecols=["object_name", "value_gold_text", "value_millions", "timestamp"],
        parse_dates=["timestamp"],
    )
    breakdowns = build_breakdowns(observations)
    trends = build_trends(observations)

    mounts = build_mounts(lookup, breakdowns, trends)
    (DATA_DIR / "mounts.json").write_text(
        json.dumps(mounts, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    summary = build_summary(mounts)
    (DATA_DIR / "summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=1),
        encoding="utf-8",
    )

    print("wrote src/data/mounts.json and src/data/summary.json")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
