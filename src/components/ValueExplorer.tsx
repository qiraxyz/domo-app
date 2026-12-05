"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { categoryMeta } from "@/lib/categories";
import { cn, formatGold, formatNumber } from "@/lib/format";
import { interpolate, noun, useLanguage, type Lang } from "@/lib/i18n";
import type { Mount, SortKey, Summary } from "@/lib/types";

import { MountCard } from "./MountCard";
import { MountDetail } from "./MountDetail";
import { MountTable } from "./MountTable";
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  FilterIcon,
  GridIcon,
  LayersIcon,
  SearchIcon,
  SparklesIcon,
  TableIcon,
} from "./icons";

interface ValueExplorerProps {
  mounts: Mount[];
  summary: Summary;
}

const SORT_KEYS: SortKey[] = ["dominant", "median", "mentions", "values", "latest", "name"];

function sortMounts(list: Mount[], sort: SortKey, lang: Lang): Mount[] {
  const sorted = [...list];
  switch (sort) {
    case "dominant":
      sorted.sort(
        (a, b) => b.dominantMillions - a.dominantMillions || b.nValues - a.nValues || b.medianMillions - a.medianMillions,
      );
      break;
    case "median":
      sorted.sort((a, b) => b.medianMillions - a.medianMillions || b.nValues - a.nValues);
      break;
    case "mentions":
      sorted.sort((a, b) => b.nMentions - a.nMentions || b.nValues - a.nValues);
      break;
    case "values":
      sorted.sort((a, b) => b.nValues - a.nValues || b.nMentions - a.nMentions);
      break;
    case "latest":
      sorted.sort((a, b) => (b.latestDate ?? "").localeCompare(a.latestDate ?? "") || b.nValues - a.nValues);
      break;
    case "name":
      sorted.sort((a, b) => a.name.localeCompare(b.name, lang === "id" ? "id" : "en"));
      break;
  }
  return sorted;
}

export function ValueExplorer({ mounts, summary }: ValueExplorerProps) {
  const { lang, locale, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [valueFilter, setValueFilter] = useState("all");
  const [sort, setSort] = useState<SortKey>("dominant");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [minFive, setMinFive] = useState(true);
  const [refOnly, setRefOnly] = useState(false);
  const [selected, setSelected] = useState<Mount | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const closeDetail = useCallback(() => setSelected(null), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.tagName === "SELECT" || target?.isContentEditable;
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const valueOptions = useMemo(() => {
    const seen = new Set<string>();
    return summary.topValues.filter((entry) => {
      if (seen.has(entry.value)) return false;
      seen.add(entry.value);
      return true;
    });
  }, [summary.topValues]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    let list = mounts;

    if (needle) {
      list = list.filter((mount) => {
        const haystack = [mount.name, mount.sheetName ?? "", ...mount.aliases, ...mount.categories].join(" ").toLowerCase();
        return haystack.includes(needle);
      });
    }
    if (category !== "all") {
      list = list.filter((mount) => mount.categories.includes(category));
    }
    if (valueFilter !== "all") {
      list = list.filter((mount) => mount.dominant === valueFilter);
    }
    if (minFive) {
      list = list.filter((mount) => mount.nValues >= 5);
    }
    if (refOnly) {
      list = list.filter((mount) => mount.referenceMillions !== null);
    }
    return sortMounts(list, sort, lang);
  }, [mounts, query, category, valueFilter, minFive, refOnly, sort, lang]);

  const isDefault =
    query === "" && category === "all" && valueFilter === "all" && sort === "dominant" && minFive && !refOnly;

  const reset = () => {
    setQuery("");
    setCategory("all");
    setValueFilter("all");
    setSort("dominant");
    setMinFive(true);
    setRefOnly(false);
  };

  const toggleView = (next: "grid" | "table") => setView(next);

  return (
    <section id="value-list" className="mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6">
      <div className="panel rounded-2xl p-3 sm:p-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder={t.explorer.searchPlaceholder}
              aria-label={t.explorer.searchLabel}
              className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-10 pr-10 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-amber-300/40 focus:bg-white/[0.05] focus:ring-2 focus:ring-amber-300/10"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t.explorer.clearSearch}
                className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition hover:bg-white/5 hover:text-slate-200"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:flex lg:items-center">
            <label className="relative block">
              <span className="sr-only">{t.explorer.allValues}</span>
              <select
                value={valueFilter}
                onChange={(event) => setValueFilter(event.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-white/10 bg-white/[0.03] pl-3 pr-9 text-xs text-slate-300 outline-none transition hover:border-white/20 focus:border-amber-300/40 lg:w-[168px]"
              >
                <option value="all">{t.explorer.allValues}</option>
                {valueOptions.map((entry) => (
                  <option key={entry.value} value={entry.value}>
                    {interpolate(t.explorer.valueOption, {
                      value: formatGold(entry.value),
                      count: formatNumber(entry.count, locale),
                      mountWord: noun(entry.count, lang, t.words.mount, t.words.mounts),
                    })}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </label>

            <label className="relative block">
              <span className="sr-only">{t.explorer.sortPrefix}</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="h-11 w-full appearance-none rounded-xl border border-white/10 bg-white/[0.03] pl-3 pr-9 text-xs text-slate-300 outline-none transition hover:border-white/20 focus:border-amber-300/40 lg:w-[152px]"
              >
                {SORT_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {t.explorer.sortPrefix} {t.explorer.sort[key]}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </label>

            <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
              <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1" role="group" aria-label={t.explorer.viewLabel}>
                <button
                  type="button"
                  onClick={() => toggleView("grid")}
                  aria-pressed={view === "grid"}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium transition",
                    view === "grid" ? "bg-white/10 text-amber-200 shadow-sm" : "text-slate-500 hover:text-slate-300",
                  )}
                >
                  <GridIcon className="h-3.5 w-3.5" />
                  {t.explorer.cards}
                </button>
                <button
                  type="button"
                  onClick={() => toggleView("table")}
                  aria-pressed={view === "table"}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium transition",
                    view === "table" ? "bg-white/10 text-amber-200 shadow-sm" : "text-slate-500 hover:text-slate-300",
                  )}
                >
                  <TableIcon className="h-3.5 w-3.5" />
                  {t.explorer.table}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2 border-t border-white/[0.06] pt-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition",
                category === "all"
                  ? "border-amber-300/30 bg-amber-300/10 text-amber-100"
                  : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200",
              )}
            >
              {t.explorer.all}
              <span className="text-[10px] text-slate-500">{mounts.length}</span>
            </button>
            {summary.categories.map((entry) => {
              const meta = categoryMeta(entry.name);
              const active = category === entry.name;
              return (
                <button
                  key={entry.name}
                  type="button"
                  onClick={() => setCategory(active ? "all" : entry.name)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition",
                    active
                      ? meta.chip
                      : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200",
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
                  {entry.name}
                  <span className={cn("text-[10px]", active ? "text-white/50" : "text-slate-600")}>{entry.count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMinFive((value) => !value)}
              aria-pressed={minFive}
              title={t.explorer.minFiveTitle}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition",
                minFive
                  ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-200"
                  : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200",
              )}
            >
              {minFive ? <CheckIcon className="h-3 w-3" /> : <FilterIcon className="h-3 w-3" />}
              {t.explorer.minFive}
            </button>
            <button
              type="button"
              onClick={() => setRefOnly((value) => !value)}
              aria-pressed={refOnly}
              title={t.explorer.referenceTitle}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition",
                refOnly
                  ? "border-amber-300/30 bg-amber-300/10 text-amber-100"
                  : "border-white/[0.08] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200",
              )}
            >
              {refOnly ? <CheckIcon className="h-3 w-3" /> : <FilterIcon className="h-3 w-3" />}
              {t.explorer.reference}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          {interpolate(t.explorer.showing, {
            shown: formatNumber(filtered.length, locale),
            total: formatNumber(mounts.length, locale),
          })}
          {minFive && <span className="ml-1.5 text-slate-600">{t.explorer.minFiveSuffix}</span>}
        </p>
        <div className="flex items-center gap-3 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <LayersIcon className="h-3.5 w-3.5" />
            {view === "grid" ? t.explorer.cardView : t.explorer.tableView}
          </span>
          {!isDefault && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[10px] text-slate-300 transition hover:border-amber-300/30 hover:text-amber-200"
            >
              <CloseIcon className="h-3 w-3" />
              {t.explorer.reset}
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel flex flex-col items-center justify-center rounded-2xl px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
            <SearchIcon className="h-6 w-6 text-slate-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-200">{t.explorer.emptyTitle}</h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{t.explorer.emptyBody}</p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-xs font-medium text-amber-100 transition hover:bg-amber-300/15"
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            {t.explorer.resetAll}
          </button>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((mount) => (
            <MountCard key={mount.id} mount={mount} onSelect={setSelected} />
          ))}
        </div>
      ) : (
        <MountTable mounts={filtered} sort={sort} onSort={setSort} onSelect={setSelected} />
      )}

      {selected && <MountDetail mount={selected} onClose={closeDetail} />}
    </section>
  );
}
