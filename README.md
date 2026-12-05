# DomoApp — Fisch Dominant Mount Value List

**DomoApp** is a Fisch mount *value list* web app built from the output of a **sentiment-classification pipeline (Linear SVM)** over community Discord conversations. Every value is produced by model inference and automatic extraction — none are typed in by hand.

The UI is **English by default** and can be switched to **Indonesian** at any time from the header.

- Framework: Next.js 16 (App Router, Turbopack) + React 19 + Tailwind CSS 4
- Data: 305,064 Discord messages → 53,805 RELEVANT → 38,033 mount mentions → 6,330 valued observations
- Mounts: 296 mounts with values, 292 with local images
- Model test metrics: **94.9% accuracy · 0.9493 F1-macro · 0.9813 AUC**

## Features

- **Card and table views** for all 296 valued mounts, using local WebP images.
- **Dominant value** (mode), median, min/max, latest/oldest value, time span, and latest-vs-oldest change.
- **Search** by mount name, alias, or category, with a `/` keyboard shortcut.
- **Category filters** (15 sheet categories + `Uncatalogued`), dominant-value filter, and a "Has reference" filter.
- **Sorting** by dominant value, median, mentions, observations, latest value, or name.
- **Detail modal** with value distribution (top 8 + remainder), monthly median trend (log scale), conversation median vs `mount_list` reference, and sources/category.
- **Min. 5 observations** is on by default (186 mounts) to keep the list stable; turn it off to see all 296 mounts.
- **Language switch (EN/ID)** in the header. The choice is persisted in `localStorage` under `domoapp-lang`, and number/date formatting follows the selected locale (`en-US` / `id-ID`).

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript |
| Data | Static JSON generated from pipeline 2 artefacts |
| Images | 497 local WebP assets in `public/mounts/` |

## Getting started

Requires **Node.js 20.9+** (or the version supported by Next.js 16).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
npm run lint
```

No environment variables are required.

## Project structure

```
.
├─ public/mounts/           # 497 local WebP mount icons (committed, ~1 MB)
├─ src/app/                 # root layout, page shell, theme, icon
├─ src/components/          # HomeView, ValueExplorer, MountCard, MountTable, MountDetail, language toggle
├─ src/data/mounts.json     # 296 mount records (stats, breakdown, trend)
├─ src/data/summary.json    # totals, model metrics, categories, highlights
├─ src/lib/                 # types, i18n (EN/ID), locale-aware formatting, category colors
└─ scripts/build-data.py    # regenerates images + datasets from pipeline output
```

The heavy artefacts used to *produce* the data — the raw dataset, `svm_linear_model/` pipeline output, and the Bokeh dashboard — are not part of this repository. They live next to the app during development, and only the compact JSON/WebP outputs are committed for deployment.

## Data provenance & rules

1. **Classification**: the entire raw corpus (305,064 messages) is predicted by the final `SelectKBest(chi2, k=5000)` + `LinearSVC(C=1.0)` model. There is no per-message manual filtering.
   - 53,805 messages predicted RELEVANT → 38,033 mount mentions → 6,330 valued observations.
   - 296 mounts have values; 289/436 names match `mount_list.csv`; 39/40 references observed.
2. **Data rows**: every `data_label/` row is used as-is; there is no tuning on the test set. The app does not modify pipeline 2 or the Bokeh dashboard.
3. **Images & attributes** come from the [community Google Sheet](https://docs.google.com/spreadsheets/d/1ETIx6osL5t39B1BHX3f8512t8r9bWvzL_XV_hY37zEQ/edit?gid=35534545#gid=35534545). The CSV export drops icons, so the builder uses the **XLSX** export and reads embedded images with `openpyxl`.
4. **Valued mounts only**: the app only shows mounts present in the model output (`mount_value_stats.csv`), not the entire sheet.
5. **4 mounts without images** (`baby cactus`, `black`, `neon raptor`, `shadow`) render a placeholder because their names have no match in the sheet.

> Quality note: values are extracted from free text, so outliers such as `1K` or `100B` may come from troll numbers or another item in the same message. Treat the **dominant value** and **median** as the primary reference.

## Regenerating the data

This step is optional and only needed when the pipeline output changes. It requires Python 3.10+ with `pandas`, `openpyxl`, and `Pillow`, plus the pipeline 2 artefacts in `../svm_linear_model/`.

```bash
python scripts/build-data.py
```

The script will:

1. download the XLSX sheet to a temporary folder;
2. extract 497 icons and convert them to WebP in `public/mounts/`;
3. match model names to sheet items (with manual overrides for `og reindeer`, `vane`, `ignis`, and `Gold Rhea`);
4. rewrite `src/data/mounts.json` and `src/data/summary.json`.

Run `npm run build` afterwards so the new data is bundled.

## Deployment

The app is a standard Next.js static-friendly build and can be deployed to Vercel or any Node.js host:

```bash
npm ci
npm run build
npm start
```

Only source, JSON data, and the WebP images are needed. `node_modules/`, `.next/`, build output, logs, env files, and local tooling caches are excluded via `.gitignore`.

## Credits

- Mount images & attributes: community-maintained Google Sheets.
- Values: pipeline 2 SVM Linear classification and automatic value extraction.
