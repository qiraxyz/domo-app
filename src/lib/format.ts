const numberFormatterCache = new Map<string, Intl.NumberFormat>();
const dateFormatterCache = new Map<string, Intl.DateTimeFormat>();
const monthFormatterCache = new Map<string, Intl.DateTimeFormat>();

function numberFormatter(locale: string): Intl.NumberFormat {
  let formatter = numberFormatterCache.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale);
    numberFormatterCache.set(locale, formatter);
  }
  return formatter;
}

function dateFormatter(locale: string): Intl.DateTimeFormat {
  let formatter = dateFormatterCache.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    dateFormatterCache.set(locale, formatter);
  }
  return formatter;
}

function monthFormatter(locale: string): Intl.DateTimeFormat {
  let formatter = monthFormatterCache.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { month: "short" });
    monthFormatterCache.set(locale, formatter);
  }
  return formatter;
}

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function formatNumber(value: number | null | undefined, locale = "en-US"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return numberFormatter(locale).format(value);
}

/** Fixed-decimal number, e.g. 94.9 or 0.9493. */
export function formatDecimal(
  value: number | null | undefined,
  digits = 2,
  locale = "en-US",
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatCompact(value: number | null | undefined, locale = "en-US"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const indonesian = locale.startsWith("id");
  if (value >= 1_000_000) return `${trim(value / 1_000_000, locale)} ${indonesian ? "jt" : "M"}`;
  if (value >= 1_000) return `${trim(value / 1_000, locale)} ${indonesian ? "rb" : "K"}`;
  return numberFormatter(locale).format(value);
}

function trim(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(Number(value.toFixed(2)));
}

/** "1b" -> "1B", "400m" -> "400M", "+3 nilai lain" stays untouched. */
export function formatGold(text: string | null | undefined): string {
  if (!text) return "—";
  const match = /^([\d.,]+)\s*([kmb])$/i.exec(text.trim());
  if (!match) return text;
  return `${match[1].replace(",", ".")}${match[2].toUpperCase()}`;
}

/** Numeric (in millions) -> compact display: 0.001 -> "1K", 400 -> "400M", 1500 -> "1.5B". */
export function formatMillions(value: number | null | undefined, locale = "en-US"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  if (value >= 1000) return `${trim(value / 1000, locale)}B`;
  if (value >= 1) return `${trim(value, locale)}M`;
  if (value >= 0.001) return `${trim(value * 1000, locale)}K`;
  return trim(value * 1_000_000, locale);
}

export function formatPct(
  value: number | null | undefined,
  digits = 1,
  signed = true,
  locale = "en-US",
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
    signDisplay: signed ? "always" : "auto",
  }).format(value);
  return `${formatted}%`;
}

export function formatShare(value: number | null | undefined, locale = "en-US"): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value * 100)}%`;
}

export function formatDate(value: string | null | undefined, locale = "en-US"): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter(locale).format(date);
}

export function formatDateWithTime(value: string | null | undefined, locale = "en-US"): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${dateFormatter(locale).format(date)} · ${date.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

export function monthLabel(month: string, locale = "en-US"): string {
  const date = new Date(`${month}-01T00:00:00`);
  if (Number.isNaN(date.getTime())) return month;
  return monthFormatter(locale).format(date).replace(".", "");
}

export function changeTone(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "text-slate-400";
  if (value > 0) return "text-emerald-300";
  if (value < 0) return "text-rose-300";
  return "text-slate-400";
}
