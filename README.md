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
- **DomoApp AI chat** that answers mount and value questions only, including trade checks such as "is Angel Wings worth trading for Undead Vane?" It compares dominant value, median, latest value, monthly trend, spread, and sample size from the local dataset.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript |
| Data | Static JSON generated from pipeline 2 artefacts |
| Images | 497 local WebP assets in `public/mounts/` |
| AI chat | Alibaba Cloud Model Studio (OpenAI-compatible) via a server-only route |

## Getting started

Requires **Node.js 20.9+** (or the version supported by Next.js 16).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
npm run lint
```

### Environment variables

The website works without any environment variables; only the AI chat needs them. Copy `.env.example` to `.env.local` and fill in:

```bash
API_KEY_ALIBABA=your-api-key
AI_BASE_URL=https://ws-gtnn1g4470a876t0.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1
AI_MODEL=qwen3.8-max
```

`API_KEY_ALIBABA` is read only by the server route (`src/app/api/chat/route.ts`) and is never sent to the browser. `.env.local` is ignored by git; `.env.example` is safe to commit.

## Project structure

```
.
├─ public/mounts/           # 497 local WebP mount icons (committed, ~1 MB)
├─ src/app/                 # root layout, page shell, theme, icon
├─ src/app/api/chat/        # server-only chat route (keeps the API key private)
├─ src/components/          # HomeView, ValueExplorer, MountCard, MountTable, MountDetail, MountChat
├─ src/data/mounts.json     # 296 mount records (stats, breakdown, trend)
├─ src/data/summary.json    # totals, model metrics, categories, highlights
├─ src/lib/                 # types, i18n (EN/ID), locale-aware formatting, chat retrieval
└─ scripts/build-data.py    # regenerates images + datasets from pipeline output
```

The heavy artefacts used to *produce* the data — the raw dataset, `svm_linear_model/` pipeline output, and the Bokeh dashboard — are not part of this repository. They live next to the app during development, and only the compact JSON/WebP outputs are committed for deployment.

## AI chat (mount-scoped)

The floating **Ask AI** button (and the hero/footer buttons) opens DomoApp AI. The browser sends the conversation to `/api/chat`, which:

1. validates the messages and applies a small per-IP rate limit;
2. retrieves the mounts mentioned by name, alias, or shorthand (for example `vane` → Undead Vane, `wings` → Angel Wings);
3. builds a server-side system prompt containing the matched mounts' dominant value, median, min/max, latest/oldest, trend, sample size, plus leaderboards;
4. calls the configured OpenAI-compatible endpoint and returns the reply.

The assistant is deliberately restricted:

- It only answers about Fisch mounts, values, trends, comparisons, and trade fairness. Anything else is refused and redirected.
- It must use only the local dataset. If a mount is not among the 296 valued mounts, it says so instead of guessing.
- Trade checks compare median, dominant value, latest value, monthly trend, spread, and observation count, and flag low samples (`<5`).
- Replies follow the language of the user's question; the UI language is the fallback.
- The API key never reaches the browser. Only chat messages and the retrieved mount context are sent to the model provider.

This is not the SVM model running in the browser: the app still serves precomputed results. The chat is an explanation layer over those results, not a live price feed.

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

The site uses a standard Next.js build with one server route for chat and can be deployed to Vercel or any Node.js host:

```bash
npm ci
npm run build
npm start
```

Set `API_KEY_ALIBABA`, `AI_BASE_URL`, and `AI_MODEL` in the hosting provider's environment variables to enable chat. Only source, JSON data, and the WebP images are needed. `node_modules/`, `.next/`, build output, logs, env files, and local tooling caches are excluded via `.gitignore`.

## Credits

- Mount images & attributes: community-maintained Google Sheets.
- Values: pipeline 2 SVM Linear classification and automatic value extraction.
