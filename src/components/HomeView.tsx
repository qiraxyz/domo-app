"use client";

import type { ReactNode } from "react";

import { LanguageToggle } from "@/components/LanguageToggle";
import { MountChat, OPEN_CHAT_EVENT } from "@/components/MountChat";
import { ValueExplorer } from "@/components/ValueExplorer";
import {
  ChatIcon,
  CoinsIcon,
  DatabaseIcon,
  DomoMark,
  ExternalIcon,
  InfoIcon,
  LayersIcon,
  SparklesIcon,
} from "@/components/icons";
import mountsJson from "@/data/mounts.json";
import summaryJson from "@/data/summary.json";
import { formatDate, formatDecimal, formatGold, formatNumber, formatPct } from "@/lib/format";
import { interpolate, noun, useLanguage } from "@/lib/i18n";
import type { Mount, Summary } from "@/lib/types";

const mounts = mountsJson as unknown as Mount[];
const summary = summaryJson as unknown as Summary;

const SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1ETIx6osL5t39B1BHX3f8512t8r9bWvzL_XV_hY37zEQ/edit?gid=35534545#gid=35534545";

function HeroStat({
  icon,
  value,
  label,
  hint,
}: {
  icon: ReactNode;
  value: string;
  label: string;
  hint: string;
}) {
  return (
    <div className="panel flex items-center gap-3 rounded-2xl px-4 py-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-amber-200/80">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xl font-bold leading-none tracking-tight text-white">{value}</p>
        <p className="mt-1 truncate text-[11px] font-medium text-slate-300">{label}</p>
        <p className="truncate text-[10px] text-slate-600">{hint}</p>
      </div>
    </div>
  );
}

function StepCard({
  step,
  label,
  title,
  body,
  metric,
}: {
  step: string;
  label: string;
  title: string;
  body: string;
  metric: string;
}) {
  return (
    <div className="panel relative rounded-2xl p-5">
      <span className="absolute right-4 top-3 text-4xl font-black text-white/[0.04]">{step}</span>
      <span className="inline-flex h-7 items-center rounded-full border border-amber-300/20 bg-amber-300/[0.07] px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200/80">
        {label}
      </span>
      <h3 className="mt-3 text-base font-semibold text-slate-100">{title}</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{body}</p>
      <p className="mt-3 border-t border-white/[0.06] pt-3 text-[11px] font-medium text-cyan-300/80">{metric}</p>
    </div>
  );
}

export function HomeView() {
  const { lang, locale, t } = useLanguage();
  const { totals, model, highlights } = summary;
  const relevantShare = (totals.relevant / totals.messages) * 100;
  const accuracy = formatPct(model.testAccuracy * 100, 1, false, locale);
  const openChat = () => window.dispatchEvent(new Event(OPEN_CHAT_EVENT));

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#060a13]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/25 bg-gradient-to-br from-amber-300/15 via-white/[0.03] to-violet-500/15 shadow-[0_0_24px_-6px_rgba(246,196,83,0.5)]">
              <DomoMark className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-white">
                Domo<span className="text-amber-300">App</span>
              </span>
              <span className="block text-[8px] font-medium uppercase tracking-[0.26em] text-slate-500">
                {t.brand.subtitle}
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-xs font-medium md:flex">
            <a href="#value-list" className="text-slate-200 transition hover:text-amber-200">
              {t.nav.valueList}
            </a>
            <a href="#metodologi" className="text-slate-500 transition hover:text-slate-200">
              {t.nav.methodology}
            </a>
            <a href="#sumber" className="text-slate-500 transition hover:text-slate-200">
              {t.nav.sources}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-2.5 py-1 text-[10px] font-medium text-emerald-300 lg:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {interpolate(t.header.accuracy, { value: accuracy })}
            </span>
            <LanguageToggle />
            <a
              href="#value-list"
              className="hidden h-9 items-center rounded-full border border-amber-300/30 bg-amber-300/10 px-3.5 text-[11px] font-semibold text-amber-100 transition hover:bg-amber-300/15 sm:inline-flex"
            >
              {t.nav.viewValues}
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        <section className="relative overflow-hidden">
          <div className="hero-grid pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute -top-40 left-1/2 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-amber-400/[0.07] blur-[120px]" />
          <div className="pointer-events-none absolute -top-24 right-0 h-[320px] w-[420px] rounded-full bg-violet-500/[0.1] blur-[110px]" />

          <div className="relative mx-auto w-full max-w-7xl px-4 pb-8 pt-14 sm:px-6 sm:pt-20">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400 backdrop-blur">
                <SparklesIcon className="h-3.5 w-3.5 text-amber-300" />
                {t.hero.badge}
              </span>
              <h1 className="mt-5 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">
                {t.hero.titlePre}
                <span className="gold-text">{t.hero.titleHighlight}</span>
                <br className="hidden sm:block" />
                {t.hero.titlePost}
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-balance text-sm leading-relaxed text-slate-400 sm:text-base">
                {t.hero.bodyPre}{" "}
                <span className="text-slate-200">
                  {interpolate(t.hero.bodyMessages, { n: formatNumber(totals.messages, locale) })}
                </span>{" "}
                {t.hero.bodyPost}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <a
                  href="#value-list"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-amber-300 to-orange-400 px-5 text-xs font-bold text-[#1a1204] shadow-[0_10px_30px_-10px_rgba(246,196,83,0.7)] transition hover:brightness-110"
                >
                  {interpolate(t.hero.explore, { n: formatNumber(totals.mounts, locale) })}
                  <span aria-hidden>→</span>
                </a>
                <a
                  href="#metodologi"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-5 text-xs font-medium text-slate-300 backdrop-blur transition hover:border-white/25 hover:text-white"
                >
                  <InfoIcon className="h-3.5 w-3.5" />
                  {t.hero.how}
                </a>
                <button
                  type="button"
                  onClick={openChat}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-5 text-xs font-semibold text-amber-100 backdrop-blur transition hover:border-amber-300/50 hover:bg-amber-300/15"
                >
                  <SparklesIcon className="h-3.5 w-3.5" />
                  {t.chat.open}
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <HeroStat
                icon={<LayersIcon className="h-5 w-5" />}
                value={formatNumber(totals.mounts, locale)}
                label={t.stats.mountsLabel}
                hint={interpolate(t.stats.mountsHint, { n: formatNumber(totals.withImage, locale) })}
              />
              <HeroStat
                icon={<CoinsIcon className="h-5 w-5" />}
                value={formatNumber(totals.observations, locale)}
                label={t.stats.observationsLabel}
                hint={interpolate(t.stats.observationsHint, { n: formatNumber(totals.mentions, locale) })}
              />
              <HeroStat
                icon={<ChatIcon className="h-5 w-5" />}
                value={formatNumber(totals.messages, locale)}
                label={t.stats.messagesLabel}
                hint={interpolate(t.stats.messagesHint, {
                  pct: formatPct(relevantShare, 1, false, locale),
                })}
              />
              <HeroStat
                icon={<DatabaseIcon className="h-5 w-5" />}
                value={accuracy}
                label={t.stats.accuracyLabel}
                hint={interpolate(t.stats.accuracyHint, {
                  f1: formatDecimal(model.testF1, 3, locale),
                  auc: formatDecimal(model.testAuc, 3, locale),
                })}
              />
            </div>

            <div className="panel mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl px-4 py-3 text-[11px] text-slate-500">
              <span className="font-semibold uppercase tracking-[0.16em] text-slate-400">
                {t.highlights.label}
              </span>
              {highlights.most_valued_mount && (
                <span>
                  {t.highlights.mostValued}{" "}
                  <span className="font-medium text-slate-200">{highlights.most_valued_mount.object_name}</span>{" "}
                  <span className="text-slate-600">
                    · {formatNumber(highlights.most_valued_mount.n_values, locale)}{" "}
                    {noun(
                      highlights.most_valued_mount.n_values,
                      lang,
                      t.words.observation,
                      t.words.observations,
                    )}
                  </span>
                </span>
              )}
              {highlights.most_dominant_pair && (
                <span>
                  {t.highlights.strongest}{" "}
                  <span className="font-medium text-amber-200">
                    {highlights.most_dominant_pair.object_name} = {formatGold(highlights.most_dominant_pair.value)}
                  </span>{" "}
                  <span className="text-slate-600">· {highlights.most_dominant_pair.count}×</span>
                </span>
              )}
              {highlights.latest_observation && (
                <span>
                  {t.highlights.latest}{" "}
                  <span className="font-medium text-slate-200">
                    {highlights.latest_observation.object_name} {formatGold(highlights.latest_observation.value)}
                  </span>{" "}
                  <span className="text-slate-600">
                    · {formatDate(highlights.latest_observation.date.replace(" ", "T"), locale)}
                  </span>
                </span>
              )}
            </div>
          </div>
        </section>

        <ValueExplorer mounts={mounts} summary={summary} />

        <section id="metodologi" className="mx-auto w-full max-w-7xl px-4 pb-16 pt-16 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300/70">
                {t.methodology.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {t.methodology.title}
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-slate-500">{t.methodology.intro}</p>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <StepCard
              step="01"
              label={interpolate(t.methodology.stepLabel, { n: "01" })}
              title={t.methodology.classifyTitle}
              body={t.methodology.classifyBody}
              metric={interpolate(t.methodology.classifyMetric, {
                messages: formatNumber(totals.messages, locale),
                relevant: formatNumber(totals.relevant, locale),
              })}
            />
            <StepCard
              step="02"
              label={interpolate(t.methodology.stepLabel, { n: "02" })}
              title={t.methodology.extractTitle}
              body={t.methodology.extractBody}
              metric={interpolate(t.methodology.extractMetric, {
                mentions: formatNumber(totals.mentions, locale),
                observations: formatNumber(totals.observations, locale),
              })}
            />
            <StepCard
              step="03"
              label={interpolate(t.methodology.stepLabel, { n: "03" })}
              title={t.methodology.aggregateTitle}
              body={t.methodology.aggregateBody}
              metric={interpolate(t.methodology.aggregateMetric, {
                mounts: formatNumber(totals.mounts, locale),
                refs: formatNumber(totals.withReference, locale),
              })}
            />
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            <div className="panel rounded-2xl p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {t.methodology.definitionsTitle}
              </h3>
              <dl className="mt-3 space-y-2.5 text-[11px] leading-relaxed">
                <div>
                  <dt className="font-semibold text-amber-200/90">{t.methodology.dominantTerm}</dt>
                  <dd className="text-slate-500">{t.methodology.dominantBody}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-200">{t.methodology.medianTerm}</dt>
                  <dd className="text-slate-500">{t.methodology.medianBody}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-200">{t.methodology.latestTerm}</dt>
                  <dd className="text-slate-500">{t.methodology.latestBody}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-200">{t.methodology.referenceTerm}</dt>
                  <dd className="text-slate-500">{t.methodology.referenceBody}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-amber-300/15 bg-amber-300/[0.04] p-5">
              <h3 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200/80">
                <InfoIcon className="h-3.5 w-3.5" />
                {t.methodology.cautionTitle}
              </h3>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-400">{t.methodology.cautionP1}</p>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{t.methodology.cautionP2}</p>
              <p className="mt-3 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-[10px] leading-relaxed text-slate-500">
                {interpolate(t.methodology.cautionNote, { n: formatNumber(totals.mounts, locale) })}
              </p>
            </div>

            <div id="sumber" className="panel scroll-mt-24 rounded-2xl p-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {t.methodology.sourcesTitle}
              </h3>
              <div className="mt-3 space-y-3 text-[11px] leading-relaxed text-slate-500">
                <div>
                  <p className="font-medium text-slate-300">{t.methodology.modelTitle}</p>
                  <p>{interpolate(t.methodology.modelBody, { n: formatNumber(totals.messages, locale) })}</p>
                </div>
                <div>
                  <p className="font-medium text-slate-300">{t.methodology.imagesTitle}</p>
                  <p>
                    {interpolate(t.methodology.imagesBody, {
                      withImage: formatNumber(totals.withImage, locale),
                      mounts: formatNumber(totals.mounts, locale),
                    })}
                  </p>
                  <a
                    href={SHEET_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-1 inline-flex items-center gap-1.5 text-cyan-300/80 transition hover:text-cyan-200"
                  >
                    <ExternalIcon className="h-3 w-3" />
                    {t.methodology.openSheet}
                  </a>
                </div>
                <p className="border-t border-white/[0.06] pt-3 text-[10px] text-slate-600">
                  {interpolate(t.methodology.generated, {
                    date: formatDate(summary.generatedAt, locale),
                    seconds: formatDecimal(totals.inferenceSeconds, 1, locale),
                    f1: formatDecimal(model.cvF1, 4, locale),
                    std: formatDecimal(model.cvStd, 4, locale),
                  })}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-7 text-[10px] text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>{t.footer.tagline}</p>
          <div className="flex items-center gap-4">
            <a href="#value-list" className="transition hover:text-slate-300">
              {t.footer.valueList}
            </a>
            <a href="#metodologi" className="transition hover:text-slate-300">
              {t.footer.methodology}
            </a>
            <button
              type="button"
              onClick={openChat}
              className="inline-flex items-center gap-1 transition hover:text-slate-300"
            >
              {t.chat.open} <SparklesIcon className="h-3 w-3" />
            </button>
            <a
              href={SHEET_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 transition hover:text-slate-300"
            >
              {t.footer.imageSheet} <ExternalIcon className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>

      <MountChat />
    </>
  );
}
