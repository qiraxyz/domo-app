"use client";

import Image from "next/image";

import { categoryMeta } from "@/lib/categories";
import { cn, formatGold, formatNumber, formatPct, formatShare } from "@/lib/format";
import { interpolate, noun, useLanguage } from "@/lib/i18n";
import type { Mount } from "@/lib/types";

import { ChatIcon, CoinsIcon, ImageOffIcon, TrendDownIcon, TrendUpIcon } from "./icons";

interface MountCardProps {
  mount: Mount;
  onSelect: (mount: Mount) => void;
}

export function MountCard({ mount, onSelect }: MountCardProps) {
  const { lang, locale, t } = useLanguage();
  const meta = categoryMeta(mount.category);
  const lowSample = mount.nValues < 5;
  const sharePct = Math.max(2, Math.min(100, mount.dominantShare * 100));
  const change = mount.changePct;

  return (
    <button
      type="button"
      onClick={() => onSelect(mount)}
      aria-label={interpolate(t.card.viewDetails, { name: mount.name })}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a1120]/80 text-left transition duration-300 hover:-translate-y-1 hover:border-amber-300/30 hover:shadow-[0_22px_60px_-24px_rgba(246,196,83,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
    >
      <div className="card-sheen relative aspect-[5/4] overflow-hidden border-b border-white/[0.06]">
        <div className={cn("absolute inset-0 bg-gradient-to-b via-transparent to-transparent opacity-80", meta.soft)} />
        <div className="absolute left-3 top-3 z-10">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium backdrop-blur-md",
              meta.chip,
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
            {mount.category}
          </span>
        </div>
        <div className="absolute right-3 top-3 z-10">
          <span
            className={cn(
              "rounded-full border px-2.5 py-1 text-[10px] font-medium backdrop-blur-md",
              lowSample
                ? "border-amber-400/25 bg-amber-400/10 text-amber-200"
                : "border-white/10 bg-black/25 text-slate-300",
            )}
            title={lowSample ? t.card.lowSampleTitle : t.card.sampleTitle}
          >
            {formatNumber(mount.nValues, locale)} {noun(mount.nValues, lang, t.words.value, t.words.values)}
          </span>
        </div>

        {mount.image ? (
          <Image
            src={mount.image}
            alt={mount.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain p-7 pb-16 drop-shadow-[0_18px_26px_rgba(0,0,0,0.55)] transition duration-500 group-hover:scale-[1.07] group-hover:-rotate-1"
            draggable={false}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 pb-10 text-slate-600">
            <ImageOffIcon className="h-9 w-9" />
            <span className="text-[10px] uppercase tracking-[0.18em]">{t.card.noImage}</span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-[#080d18] via-[#080d18]/80 to-transparent px-4 pb-3 pt-12">
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-slate-400">{t.card.dominant}</p>
            <p className="gold-text text-[32px] font-bold leading-none tracking-tight">
              {formatGold(mount.dominant)}
            </p>
          </div>
          <div className="pb-0.5 text-right">
            <p className="text-xs font-semibold text-slate-300">{formatNumber(mount.dominantCount, locale)}×</p>
            <p className="text-[10px] text-slate-500">{formatShare(mount.dominantShare, locale)}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold leading-tight text-slate-100 transition-colors group-hover:text-amber-200">
              {mount.name}
            </h3>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {mount.sheetName && mount.sheetName !== mount.name ? mount.sheetName : mount.source || "—"}
            </p>
          </div>
          {change !== null && (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold",
                change > 0
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                  : change < 0
                    ? "border-rose-400/20 bg-rose-400/10 text-rose-300"
                    : "border-white/10 bg-white/[0.04] text-slate-400",
              )}
              title={t.card.changeTitle}
            >
              {change > 0 ? (
                <TrendUpIcon className="h-3 w-3" />
              ) : change < 0 ? (
                <TrendDownIcon className="h-3 w-3" />
              ) : null}
              {formatPct(change, 1, true, locale)}
            </span>
          )}
        </div>

        <div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500"
              style={{ width: `${sharePct}%` }}
            />
          </div>
          <p className="mt-1.5 text-[10px] text-slate-500">
            {interpolate(t.card.dominantShare, { share: formatShare(mount.dominantShare, locale) })}
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 text-center">
          <div>
            <dt className="text-[9px] uppercase tracking-[0.14em] text-slate-500">{t.card.median}</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-200">{formatGold(mount.median)}</dd>
          </div>
          <div className="border-x border-white/[0.06]">
            <dt className="text-[9px] uppercase tracking-[0.14em] text-slate-500">{t.card.lowest}</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-300">{formatGold(mount.min)}</dd>
          </div>
          <div>
            <dt className="text-[9px] uppercase tracking-[0.14em] text-slate-500">{t.card.latest}</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-300">{formatGold(mount.latest)}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[10px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ChatIcon className="h-3.5 w-3.5" />
            {formatNumber(mount.nMentions, locale)} {noun(mount.nMentions, lang, t.words.mention, t.words.mentions)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CoinsIcon className="h-3.5 w-3.5" />
            {formatNumber(mount.nValues, locale)} {noun(mount.nValues, lang, t.words.observation, t.words.observations)}
          </span>
        </div>
      </div>
    </button>
  );
}
