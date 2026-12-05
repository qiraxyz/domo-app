"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Lang = "en" | "id";

export const LOCALES: Record<Lang, string> = {
  en: "en-US",
  id: "id-ID",
};

export const LANG_STORAGE_KEY = "domoapp-lang";

const en = {
  common: {
    language: "Language",
  },
  nav: {
    valueList: "Value List",
    methodology: "Methodology",
    sources: "Data Sources",
    viewValues: "View values",
  },
  brand: {
    subtitle: "dominant mount application",
  },
  header: {
    accuracy: "SVM Linear · {value} test accuracy",
  },
  hero: {
    badge: "DomoApp · Fisch mount market",
    titlePre: "",
    titleHighlight: "Mount values",
    titlePost: " from real conversations",
    bodyPre: "Dominant values, medians, and price ranges for every mount — compiled by DomoApp from",
    bodyMessages: "{n} Discord messages",
    bodyPost: "classified by the SVM Linear model, not manually typed numbers.",
    explore: "Explore {n} mounts",
    how: "How it's calculated",
  },
  stats: {
    mountsLabel: "Mounts with values",
    mountsHint: "{n} with images",
    observationsLabel: "Valued observations",
    observationsHint: "from {n} mentions",
    messagesLabel: "Messages scanned",
    messagesHint: "{pct} predicted RELEVANT",
    accuracyLabel: "Model test accuracy",
    accuracyHint: "F1 {f1} · AUC {auc}",
  },
  highlights: {
    label: "Highlights",
    mostValued: "Most valued:",
    observationsSuffix: "· {n} observations",
    strongest: "Strongest dominance:",
    latest: "Latest value:",
  },
  methodology: {
    eyebrow: "Transparency",
    title: "From 305k messages to a value list",
    intro:
      "Every number on this page comes from the pipeline 2 artefacts — model inference, value extraction, then per-mount aggregation. No value is entered manually.",
    stepLabel: "Step {n}",
    classifyTitle: "Message classification",
    classifyBody:
      "TF-IDF word 1–2 + char_wb 3–5, SelectKBest chi2 k=5000, then LinearSVC. The entire raw corpus is predicted without manual filtering.",
    classifyMetric: "{messages} messages → {relevant} RELEVANT",
    extractTitle: "Value extraction",
    extractBody:
      "Conversation-aware entity typing for MOUNT mentions only. Values come from the message itself; when empty, it falls back to the parent message.",
    extractMetric: "{mentions} mentions → {observations} valued observations",
    aggregateTitle: "Per-mount aggregation",
    aggregateBody:
      "Dominant value = mode of value_gold. Median, min, max, latest, and oldest are computed from all valued observations.",
    aggregateMetric: "{mounts} mounts · {refs} with reference",
    definitionsTitle: "Metric definitions",
    dominantTerm: "Dominant value",
    dominantBody: "Mode of the values per mount; ties go to the value closest to the median.",
    medianTerm: "Median",
    medianBody: "Middle value of all valued observations, not of the dominant value.",
    latestTerm: "Latest / oldest",
    latestBody: "Valued observations with the newest / oldest timestamp.",
    referenceTerm: "Reference",
    referenceBody: "value column in mount_list.csv, parsed to millions.",
    cautionTitle: "Read with care",
    cautionP1:
      "Values are extracted from free text. Extreme numbers like 1K or 100B may come from another item in the same message or from troll numbers.",
    cautionP2:
      "Use the dominant value and median as the price guide. Min/max are signals, not final prices.",
    cautionNote:
      "The Min. 5 observations filter is on by default to keep the list stable. Turn it off to see all {n} mounts.",
    sourcesTitle: "Data sources",
    modelTitle: "Model & corpus",
    modelBody:
      "svm_linear_model/dist/svm_linear.joblib · pipeline_2 · {n} Discord messages (26 Apr – 29 Sep 2026).",
    imagesTitle: "Mount images & attributes",
    imagesBody: "Community Google Sheets — {withImage} of {mounts} mounts have an image.",
    openSheet: "Open source spreadsheet",
    generated: "Built {date} · inference {seconds} s · CV F1 {f1} ± {std}",
  },
  explorer: {
    searchPlaceholder: "Search mount, alias, or category…  (press /)",
    searchLabel: "Search mounts",
    clearSearch: "Clear search",
    allValues: "All dominant values",
    valueOption: "{value} · {count} {mountWord}",
    sortPrefix: "Sort:",
    sort: {
      dominant: "Dominant value",
      median: "Median",
      mentions: "Mentions",
      values: "Observations",
      latest: "Latest",
      name: "Name A–Z",
    },
    viewLabel: "View",
    cards: "Cards",
    table: "Table",
    all: "All",
    minFive: "Min. 5 observations",
    minFiveTitle: "Hide mounts with fewer than 5 valued observations",
    reference: "Has reference",
    referenceTitle: "Only mounts with a reference value in mount_list",
    showing: "Showing {shown} of {total} mounts",
    minFiveSuffix: "· min. 5 observations",
    cardView: "Card view",
    tableView: "Table view",
    reset: "Reset filters",
    emptyTitle: "No matching mounts",
    emptyBody: "Try another keyword, clear the category filter, or show mounts with small observation samples.",
    resetAll: "Reset all filters",
  },
  card: {
    viewDetails: "View details for {name}",
    lowSampleTitle: "Few valued observations (<5)",
    sampleTitle: "Number of valued observations",
    noImage: "no image",
    dominant: "Dominant value",
    dominantShare: "dominant in {share} of observations",
    median: "Median",
    lowest: "Lowest",
    latest: "Latest",
    changeTitle: "Latest value change vs oldest",
  },
  table: {
    dominant: "Dominant",
    median: "Median",
    lowest: "Lowest",
    highest: "Highest",
    latest: "Latest",
    values: "Values",
    mentions: "Mentions",
    change: "Change",
  },
  detail: {
    close: "Close",
    closeDetails: "Close details",
    inMountList: "in mount_list",
    sheetName: "Sheet name: {name}",
    dominant: "Dominant value",
    occurrences: "{n}× occurrences",
    shareOf: "{share} of valued observations",
    body: "From {values} valued {observationWord} across {mentions} {mentionWord} of this mount in Discord conversations.",
    statsTitle: "Value statistics",
    median: "Median",
    medianSub: "median of valued observations",
    lowest: "Lowest",
    lowestSub: "minimum value",
    highest: "Highest",
    highestSub: "maximum value",
    change: "Change",
    changeSub: "latest vs oldest",
    latest: "Latest value",
    oldest: "Oldest value",
    span: "Time span",
    spanValue: "{n} days",
    spanSub: "between valued observations",
    reference: "Reference",
    referenceMissing: "not in mount_list",
    distribution: "Value distribution",
    topValues: "top {n} values",
    dominantBadge: "dominant",
    trend: "Trend over time",
    trendEmpty: "Not enough time points to draw a trend.",
    trendNote: "Median value per month (log scale) · {n} observations",
    trendAria: "Median value trend per month",
    refTitle: "Median vs mount_list reference",
    refLabel: "Reference:",
    convMedian: "Conversation median",
    sheetRef: "Sheet reference",
    sourcesTitle: "Sources & category",
    category: "Category:",
    openSheet: "Open mount image sheet",
    disclaimer:
      "Values are extracted automatically from Discord messages predicted RELEVANT by the SVM Linear model. Extreme values may come from troll numbers or other items in the same message — prioritise the median and dominant value.",
    valuedObservations: "{n} valued observations",
    mentions: "{n} mentions",
  },
  words: {
    value: "value",
    values: "values",
    mention: "mention",
    mentions: "mentions",
    observation: "observation",
    observations: "observations",
    day: "day",
    days: "days",
    mount: "mount",
    mounts: "mounts",
  },
  chat: {
    open: "Ask AI",
    title: "DomoApp AI",
    subtitle: "Mount values & trade checks",
    close: "Close chat",
    newChat: "New chat",
    welcomeTitle: "Ask about any mount",
    welcomeBody:
      "I can compare dominant values, medians, and trends, and tell you whether a trade looks fair. Mounts and values only.",
    placeholder: "Ask about a mount or a trade…",
    send: "Send",
    thinking: "Reading the dataset…",
    disclaimer: "Uses the local SVM dataset (Apr–Sep 2026), not live prices.",
    error: "The assistant is unavailable right now. Please try again.",
    suggestions: [
      "Is trading Angel Wings for Undead Vane worth it?",
      "Compare Trident and Shadow Rhea",
      "Which mount has the highest median value?",
    ],
  },
  footer: {
    tagline: "DomoApp · dominant mount values from the sentiment classification pipeline 2.",
    valueList: "Value list",
    methodology: "Methodology",
    imageSheet: "Image sheet",
  },
};

type Dictionary = typeof en;

const id: Dictionary = {
  common: {
    language: "Bahasa",
  },
  nav: {
    valueList: "Daftar Nilai",
    methodology: "Metodologi",
    sources: "Sumber data",
    viewValues: "Lihat nilai",
  },
  brand: {
    subtitle: "aplikasi nilai dominan mount",
  },
  header: {
    accuracy: "SVM Linear · {value} akurasi uji",
  },
  hero: {
    badge: "DomoApp · pasar mount Fisch",
    titlePre: "Daftar ",
    titleHighlight: "Nilai Mount",
    titlePost: " dari percakapan asli",
    bodyPre: "Nilai dominan, median, dan rentang harga tiap mount — dirangkum DomoApp dari",
    bodyMessages: "{n} pesan Discord",
    bodyPost: "yang diklasifikasikan model SVM Linear, bukan angka yang diketik manual.",
    explore: "Jelajahi {n} mount",
    how: "Cara menghitungnya",
  },
  stats: {
    mountsLabel: "Mount punya nilai",
    mountsHint: "{n} dengan gambar",
    observationsLabel: "Observasi bernilai",
    observationsHint: "dari {n} sebutan",
    messagesLabel: "Pesan dipindai",
    messagesHint: "{pct} diprediksi RELEVANT",
    accuracyLabel: "Akurasi uji model",
    accuracyHint: "F1 {f1} · AUC {auc}",
  },
  highlights: {
    label: "Sorotan",
    mostValued: "Paling banyak nilai:",
    observationsSuffix: "· {n} observasi",
    strongest: "Dominasi terkuat:",
    latest: "Nilai terbaru:",
  },
  methodology: {
    eyebrow: "Transparansi",
    title: "Dari 305 ribu pesan menjadi daftar nilai",
    intro:
      "Semua angka di halaman ini berasal dari artefak pipeline 2 — inference model, ekstraksi nilai, lalu agregasi per mount. Tidak ada nilai yang diisi manual.",
    stepLabel: "Langkah {n}",
    classifyTitle: "Klasifikasi pesan",
    classifyBody:
      "TF-IDF word 1–2 + char_wb 3–5, SelectKBest chi2 k=5000, lalu LinearSVC. Seluruh corpus mentah diprediksi tanpa filter manual.",
    classifyMetric: "{messages} pesan → {relevant} RELEVANT",
    extractTitle: "Ekstraksi nilai",
    extractBody:
      "Entity typing conversation-aware hanya untuk tipe MOUNT. Nilai diambil dari pesan sendiri; jika kosong, fallback ke parent message.",
    extractMetric: "{mentions} sebutan → {observations} observasi bernilai",
    aggregateTitle: "Agregasi per mount",
    aggregateBody:
      "Nilai dominan = modus value_gold. Median, min, max, terbaru, dan terlama dihitung dari seluruh observasi bernilai.",
    aggregateMetric: "{mounts} mount · {refs} punya referensi",
    definitionsTitle: "Definisi metrik",
    dominantTerm: "Nilai dominan",
    dominantBody: "Modus nilai per mount; jika seri, dipilih yang terdekat ke median.",
    medianTerm: "Median",
    medianBody: "Nilai tengah dari seluruh observasi bernilai, bukan dari nilai dominan.",
    latestTerm: "Terbaru / terlama",
    latestBody: "Observasi bernilai dengan timestamp paling akhir / paling awal.",
    referenceTerm: "Referensi",
    referenceBody: "Kolom value pada mount_list.csv; diparse ke satuan juta.",
    cautionTitle: "Baca dengan hati-hati",
    cautionP1:
      "Nilai diekstrak dari teks bebas. Angka ekstrem seperti 1K atau 100B bisa berasal dari item lain di pesan yang sama atau angka troll.",
    cautionP2:
      "Gunakan nilai dominan dan median sebagai gambaran harga. Min/max adalah sinyal, bukan harga final.",
    cautionNote:
      "Filter Min. 5 observasi aktif secara default untuk menjaga daftar tetap stabil. Matikan untuk melihat seluruh {n} mount.",
    sourcesTitle: "Sumber data",
    modelTitle: "Model & corpus",
    modelBody:
      "svm_linear_model/dist/svm_linear.joblib · pipeline_2 · {n} pesan Discord (26 Apr – 29 Sep 2026).",
    imagesTitle: "Gambar & atribut mount",
    imagesBody: "Google Sheets komunitas — {withImage} dari {mounts} mount punya gambar.",
    openSheet: "Buka spreadsheet sumber",
    generated: "Dibuat {date} · inference {seconds} s · F1 CV {f1} ± {std}",
  },
  explorer: {
    searchPlaceholder: "Cari mount, alias, atau kategori…  (tekan /)",
    searchLabel: "Cari mount",
    clearSearch: "Hapus pencarian",
    allValues: "Semua nilai dominan",
    valueOption: "{value} · {count} {mountWord}",
    sortPrefix: "Urut:",
    sort: {
      dominant: "Nilai dominan",
      median: "Median",
      mentions: "Sebutan",
      values: "Observasi",
      latest: "Terbaru",
      name: "Nama A–Z",
    },
    viewLabel: "Tampilan",
    cards: "Kartu",
    table: "Tabel",
    all: "Semua",
    minFive: "Min. 5 observasi",
    minFiveTitle: "Sembunyikan mount dengan kurang dari 5 observasi bernilai",
    reference: "Punya referensi",
    referenceTitle: "Hanya mount yang punya nilai referensi di mount_list",
    showing: "Menampilkan {shown} dari {total} mount",
    minFiveSuffix: "· min. 5 observasi",
    cardView: "Tampilan kartu",
    tableView: "Tampilan tabel",
    reset: "Reset filter",
    emptyTitle: "Tidak ada mount yang cocok",
    emptyBody:
      "Coba kata kunci lain, matikan filter kategori, atau tampilkan mount dengan sampel observasi kecil.",
    resetAll: "Reset semua filter",
  },
  card: {
    viewDetails: "Lihat detail {name}",
    lowSampleTitle: "Sampel observasi masih sedikit (<5)",
    sampleTitle: "Jumlah observasi bernilai",
    noImage: "tanpa gambar",
    dominant: "Nilai dominan",
    dominantShare: "dominan muncul di {share} observasi",
    median: "Median",
    lowest: "Terendah",
    latest: "Terbaru",
    changeTitle: "Perubahan nilai terbaru dibanding terlama",
  },
  table: {
    dominant: "Dominan",
    median: "Median",
    lowest: "Terendah",
    highest: "Tertinggi",
    latest: "Terbaru",
    values: "Nilai",
    mentions: "Sebutan",
    change: "Perubahan",
  },
  detail: {
    close: "Tutup",
    closeDetails: "Tutup detail",
    inMountList: "ada di mount_list",
    sheetName: "Nama sheet: {name}",
    dominant: "Nilai dominan",
    occurrences: "{n}× muncul",
    shareOf: "{share} dari observasi bernilai",
    body: "Dari {values} {observationWord} bernilai pada {mentions} {mentionWord} mount ini di percakapan Discord.",
    statsTitle: "Statistik nilai",
    median: "Median",
    medianSub: "nilai tengah observasi",
    lowest: "Terendah",
    lowestSub: "nilai minimum",
    highest: "Tertinggi",
    highestSub: "nilai maksimum",
    change: "Perubahan",
    changeSub: "terbaru vs terlama",
    latest: "Nilai terbaru",
    oldest: "Nilai terlama",
    span: "Rentang waktu",
    spanValue: "{n} hari",
    spanSub: "antar observasi bernilai",
    reference: "Referensi",
    referenceMissing: "tidak ada di mount_list",
    distribution: "Sebaran nilai",
    topValues: "top {n} nilai",
    dominantBadge: "dominan",
    trend: "Tren waktu",
    trendEmpty: "Belum cukup titik waktu untuk menggambar tren.",
    trendNote: "Median nilai per bulan (skala log) · {n} observasi",
    trendAria: "Tren median nilai per bulan",
    refTitle: "Median vs referensi mount_list",
    refLabel: "Referensi:",
    convMedian: "Median percakapan",
    sheetRef: "Referensi sheet",
    sourcesTitle: "Sumber & kategori",
    category: "Kategori:",
    openSheet: "Buka sheet gambar mount",
    disclaimer:
      "Nilai diekstrak otomatis dari pesan Discord yang diprediksi RELEVANT oleh model SVM Linear. Nilai ekstrem bisa berasal dari angka troll atau item lain di pesan yang sama — utamakan median dan nilai dominan.",
    valuedObservations: "{n} observasi bernilai",
    mentions: "{n} sebutan",
  },
  words: {
    value: "nilai",
    values: "nilai",
    mention: "sebutan",
    mentions: "sebutan",
    observation: "observasi",
    observations: "observasi",
    day: "hari",
    days: "hari",
    mount: "mount",
    mounts: "mount",
  },
  chat: {
    open: "Tanya AI",
    title: "DomoApp AI",
    subtitle: "Nilai mount & cek trade",
    close: "Tutup chat",
    newChat: "Chat baru",
    welcomeTitle: "Tanya soal mount apa saja",
    welcomeBody:
      "Saya bisa membandingkan nilai dominan, median, dan tren, lalu menilai apakah suatu trade terlihat fair. Hanya soal mount dan nilai.",
    placeholder: "Tanya soal mount atau trade…",
    send: "Kirim",
    thinking: "Membaca dataset…",
    disclaimer: "Memakai dataset SVM lokal (Apr–Sep 2026), bukan harga live.",
    error: "Asisten sedang tidak tersedia. Coba lagi.",
    suggestions: [
      "Apakah tukar Angel Wings dengan Undead Vane worth it?",
      "Bandingkan Trident dan Shadow Rhea",
      "Mount mana yang median nilainya paling tinggi?",
    ],
  },
  footer: {
    tagline: "DomoApp · daftar nilai dominan mount dari pipeline 2 klasifikasi sentimen.",
    valueList: "Daftar nilai",
    methodology: "Metodologi",
    imageSheet: "Sheet gambar",
  },
};

const dictionaries: Record<Lang, Dictionary> = { en, id };

export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

/** English nouns are pluralised for counts other than 1; Indonesian is invariant. */
export function noun(count: number, lang: Lang, singular: string, plural: string): string {
  return lang === "en" && count !== 1 ? plural : singular;
}

interface LanguageContextValue {
  lang: Lang;
  locale: string;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const LANG_CHANGE_EVENT = "domoapp-lang-change";

function subscribeToLanguage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LANG_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LANG_CHANGE_EVENT, callback);
  };
}

function getStoredLanguage(): Lang {
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    return stored === "id" ? "id" : "en";
  } catch {
    return "en";
  }
}

function getServerLanguage(): Lang {
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribeToLanguage, getStoredLanguage, getServerLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage access failures (private mode, blocked cookies)
    }
    window.dispatchEvent(new Event(LANG_CHANGE_EVENT));
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "en" ? "id" : "en");
  }, [lang, setLang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      locale: LOCALES[lang],
      setLang,
      toggleLang,
      t: dictionaries[lang],
    }),
    [lang, setLang, toggleLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside a LanguageProvider");
  }
  return context;
}
