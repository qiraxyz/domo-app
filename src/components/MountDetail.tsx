"use client";

import Image from "next/image";
import { useEffect } from "react";

import { categoryMeta } from "@/lib/categories";
import {
  cn,
  formatDateWithTime,
  formatGold,
  formatMillions,
  formatNumber,
  formatPct,
  formatShare,
  monthLabel,
} from "@/lib/format";
import { interpolate, noun, useLanguage } from "@/lib/i18n";
import type { Mount, TrendPoint } from "@/lib/types";

import {
  ChatIcon,
  CloseIcon,
  CoinsIcon,
  ExternalIcon,
  ImageOffIcon,
  InfoIcon,
  TrendDownIcon,
  TrendUpIcon,
} from "./icons";

const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1ETIx6osL5t39B1BHX3f8512t8r9bWvzL_XV_hY37zEQ/edit?gid=35534545#gid=35534545";

interface MountDetailProps {
  mount: Mount;
  onClose: () => void;
}

function Stat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3">
      <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className={cn("mt-1 text-lg font-semibold leading-none", accent ? "gold-text" : "text-slate-100")}>
        {value}
      </p>
      {sub && <p className="mt-1.5 text-[10px] leading-tight text-slate-500">{sub}</p>}
    </div>
  );
}

function TrendChart({ points }: { points: TrendPoint[] }) {
  const { locale, t } = useLanguage();

  if (points.length < 2) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-white/10 text-xs text-slate-500">
        {t.detail.trendEmpty}
      </div>
    );
  }

  const width = 640;
  const height = 190;
  const padding = { left: 50, right: 16, top: 16, bottom: 30 };
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;

  const logs = points.map((point) => Math.log10(point.median));
  const minLog = Math.min(...logs);
  const maxLog = Math.max(...logs);
  const span = maxLog - minLog || 1;

  const coords = points.map((point, index) => {
    const x = padding.left + (index / (points.length - 1)) * innerW;
    const y = padding.top + (1 - (logs[index] - minLog) / span) * innerH;
    return { x, y, point };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${padding.top + innerH} L${coords[0].x.toFixed(1)},${padding.top + innerH} Z`;

  const yTicks = [0, 0.5, 1].map((fraction) => {
    const log = maxLog - fraction * span;
    return {
      y: padding.top + fraction * innerH,
      label: formatMillions(10 ** log, locale),
    };
  });

  const labelIndexes = Array.from(
    new Set([0, Math.round((points.length - 1) / 3), Math.round((2 * (points.length - 1)) / 3), points.length - 1]),
  );

  const totalObservations = points.reduce((sum, point) => sum + point.count, 0);

  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={t.detail.trendAria}>
        <defs>
          <linearGradient id="trend-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#f6c453" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
          <linearGradient id="trend-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f6c453" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f6c453" stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => (
          <g key={tick.y}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={tick.y}
              y2={tick.y}
              stroke="rgba(148,163,184,0.12)"
              strokeDasharray="3 5"
            />
            <text x={padding.left - 8} y={tick.y + 3} textAnchor="end" fontSize="9" fill="#64748b">
              {tick.label}
            </text>
          </g>
        ))}

        <path d={areaPath} fill="url(#trend-area)" />
        <path d={linePath} fill="none" stroke="url(#trend-line)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

        {coords.map((c) => (
          <g key={c.point.month}>
            <circle cx={c.x} cy={c.y} r={c.point.count >= 10 ? 4 : 3} fill="#0a1120" stroke="#f6c453" strokeWidth="2" />
          </g>
        ))}

        {labelIndexes.map((index) => (
          <text
            key={index}
            x={coords[index].x}
            y={height - 8}
            textAnchor={index === 0 ? "start" : index === points.length - 1 ? "end" : "middle"}
            fontSize="9"
            fill="#64748b"
          >
            {monthLabel(points[index].month, locale)}
          </text>
        ))}
      </svg>
      <p className="px-2 pb-1 text-[10px] text-slate-500">
        {interpolate(t.detail.trendNote, { n: formatNumber(totalObservations, locale) })}
      </p>
    </div>
  );
}

export function MountDetail({ mount, onClose }: MountDetailProps) {
  const { lang, locale, t } = useLanguage();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const meta = categoryMeta(mount.category);
  const change = mount.changePct;
  const breakdownTotal = mount.nValues || 1;
  const reference = mount.referenceMillions;
  const compareMax = reference ? Math.max(reference, mount.medianMillions) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mount-detail-title"
    >
      <button
        type="button"
        aria-label={t.detail.closeDetails}
        onClick={onClose}
        className="absolute inset-0 bg-[#03060d]/80 backdrop-blur-md"
      />

      <div className="pop-in relative z-10 max-h-[93vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#080e1b] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] sm:rounded-3xl">
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/40 text-slate-300 backdrop-blur transition hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
          aria-label={t.detail.close}
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        <div className="relative h-56 overflow-hidden border-b border-white/[0.07] sm:h-64">
          <div className={cn("absolute inset-0 bg-gradient-to-b via-transparent to-[#080e1b]", meta.soft)} />
          <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_10%,rgba(255,255,255,0.08),transparent_70%)]" />
          {mount.image ? (
            <Image
              src={mount.image}
              alt={mount.name}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-contain p-8 pb-12 drop-shadow-[0_24px_40px_rgba(0,0,0,0.6)]"
              priority
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 pb-8 text-slate-600">
              <ImageOffIcon className="h-10 w-10" />
              <span className="text-[10px] uppercase tracking-[0.2em]">{t.card.noImage}</span>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium backdrop-blur",
                    meta.chip,
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
                  {mount.category}
                </span>
                {mount.inMountList && (
                  <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-1 text-[10px] text-slate-300 backdrop-blur">
                    {t.detail.inMountList}
                  </span>
                )}
              </div>
              <h2 id="mount-detail-title" className="mt-2.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {mount.name}
              </h2>
              {mount.sheetName && mount.sheetName !== mount.name && (
                <p className="mt-1 text-xs text-slate-400">
                  {interpolate(t.detail.sheetName, { name: mount.sheetName })}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-7">
          <div className="rounded-2xl border border-amber-300/15 bg-gradient-to-br from-amber-300/[0.08] via-transparent to-transparent p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-amber-200/70">{t.detail.dominant}</p>
                <p className="gold-text mt-1 text-5xl font-bold leading-none tracking-tight">
                  {formatGold(mount.dominant)}
                </p>
              </div>
              <div className="text-right text-xs text-slate-400">
                <p className="text-base font-semibold text-slate-200">
                  {interpolate(t.detail.occurrences, { n: formatNumber(mount.dominantCount, locale) })}
                </p>
                <p className="mt-0.5">
                  {interpolate(t.detail.shareOf, { share: formatShare(mount.dominantShare, locale) })}
                </p>
              </div>
            </div>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500"
                style={{ width: `${Math.max(2, Math.min(100, mount.dominantShare * 100))}%` }}
              />
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
              {interpolate(t.detail.body, {
                values: formatNumber(mount.nValues, locale),
                observationWord: noun(mount.nValues, lang, t.words.observation, t.words.observations),
                mentions: formatNumber(mount.nMentions, locale),
                mentionWord: noun(mount.nMentions, lang, t.words.mention, t.words.mentions),
              })}
            </p>
          </div>

          <section>
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              {t.detail.statsTitle}
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label={t.detail.median} value={formatGold(mount.median)} sub={t.detail.medianSub} />
              <Stat label={t.detail.lowest} value={formatGold(mount.min)} sub={t.detail.lowestSub} />
              <Stat label={t.detail.highest} value={formatGold(mount.max)} sub={t.detail.highestSub} />
              <Stat
                label={t.detail.change}
                value={change === null ? "—" : formatPct(change, 1, true, locale)}
                sub={t.detail.changeSub}
              />
              <Stat
                label={t.detail.latest}
                value={formatGold(mount.latest)}
                sub={formatDateWithTime(mount.latestDate, locale)}
              />
              <Stat
                label={t.detail.oldest}
                value={formatGold(mount.oldest)}
                sub={formatDateWithTime(mount.oldestDate, locale)}
              />
              <Stat
                label={t.detail.span}
                value={
                  mount.daysSpan === null
                    ? "—"
                    : `${formatNumber(mount.daysSpan, locale)} ${noun(mount.daysSpan, lang, t.words.day, t.words.days)}`
                }
                sub={t.detail.spanSub}
              />
              <Stat
                label={t.detail.reference}
                value={reference !== null ? formatMillions(reference, locale) : "—"}
                sub={mount.referenceRaw ? `raw: ${mount.referenceRaw}` : t.detail.referenceMissing}
              />
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-end justify-between gap-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {t.detail.distribution}
              </h3>
              <span className="text-[10px] text-slate-600">
                {interpolate(t.detail.topValues, { n: Math.min(8, mount.breakdown.length) })}
              </span>
            </div>
            <div className="space-y-2.5">
              {mount.breakdown.map((entry, index) => {
                const pct = (entry.count / breakdownTotal) * 100;
                const isDominant = entry.value === mount.dominant;
                return (
                  <div key={`${entry.value}-${index}`}>
                    <div className="mb-1 flex items-center justify-between text-[11px]">
                      <span
                        className={cn(
                          "font-medium tabular-nums",
                          isDominant ? "text-amber-200" : "text-slate-300",
                        )}
                      >
                        {formatGold(entry.value)}
                        {isDominant && (
                          <span className="ml-2 rounded bg-amber-400/10 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-amber-300/80">
                            {t.detail.dominantBadge}
                          </span>
                        )}
                      </span>
                      <span className="text-slate-500">
                        {formatNumber(entry.count, locale)}× · {formatShare(pct / 100, locale)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          isDominant
                            ? "bg-gradient-to-r from-amber-300 to-orange-500"
                            : "bg-gradient-to-r from-slate-500/70 to-slate-400/50",
                        )}
                        style={{ width: `${Math.max(1.5, Math.min(100, pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {mount.trend.length > 0 && (
            <section>
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {t.detail.trend}
              </h3>
              <TrendChart points={mount.trend} />
            </section>
          )}

          {reference !== null && (
            <section>
              <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {t.detail.refTitle}
              </h3>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    {t.detail.refLabel} <span className="font-semibold text-slate-200">{mount.referenceRaw}</span>
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold",
                      (mount.vsReferencePct ?? 0) > 0
                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                        : (mount.vsReferencePct ?? 0) < 0
                          ? "border-rose-400/20 bg-rose-400/10 text-rose-300"
                          : "border-white/10 bg-white/5 text-slate-400",
                    )}
                  >
                    {(mount.vsReferencePct ?? 0) > 0 ? (
                      <TrendUpIcon className="h-3 w-3" />
                    ) : (mount.vsReferencePct ?? 0) < 0 ? (
                      <TrendDownIcon className="h-3 w-3" />
                    ) : null}
                    {formatPct(mount.vsReferencePct, 1, true, locale)}
                  </span>
                </div>
                {[
                  { label: t.detail.convMedian, value: mount.medianMillions, color: "from-sky-400 to-cyan-400" },
                  { label: t.detail.sheetRef, value: reference, color: "from-amber-300 to-orange-500" },
                ].map((row) => (
                  <div key={row.label} className="mb-2 last:mb-0">
                    <div className="mb-1 flex justify-between text-[10px]">
                      <span className="text-slate-400">{row.label}</span>
                      <span className="tabular-nums text-slate-300">{formatMillions(row.value, locale)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                      <div
                        className={cn("h-full rounded-full bg-gradient-to-r", row.color)}
                        style={{ width: `${Math.max(2, (row.value / compareMax) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(mount.sources.length > 0 || mount.categories.length > 1) && (
            <section className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <h3 className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                <InfoIcon className="h-3.5 w-3.5" />
                {t.detail.sourcesTitle}
              </h3>
              <p className="text-[11px] text-slate-400">
                {t.detail.category} {mount.categories.join(" · ")}
              </p>
              {mount.sources.length > 0 && (
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{mount.sources.join(" — ")}</p>
              )}
              <a
                href={SHEET_URL}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-cyan-300/80 transition hover:text-cyan-200"
              >
                <ExternalIcon className="h-3 w-3" />
                {t.detail.openSheet}
              </a>
            </section>
          )}

          <div className="flex items-center gap-2 rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-2.5 text-[10px] leading-relaxed text-slate-500">
            <ChatIcon className="h-3.5 w-3.5 shrink-0" />
            <p>{t.detail.disclaimer}</p>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.06] pt-4 text-[10px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <CoinsIcon className="h-3.5 w-3.5" />
              {interpolate(t.detail.valuedObservations, { n: formatNumber(mount.nValues, locale) })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ChatIcon className="h-3.5 w-3.5" />
              {interpolate(t.detail.mentions, { n: formatNumber(mount.nMentions, locale) })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
