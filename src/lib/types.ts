export interface BreakdownEntry {
  value: string;
  count: number;
  millions: number | null;
}

export interface TrendPoint {
  month: string;
  median: number;
  count: number;
}

export interface Mount {
  id: string;
  name: string;
  sheetName: string | null;
  aliases: string[];
  category: string;
  categories: string[];
  sources: string[];
  source: string;
  image: string | null;
  nValues: number;
  nMentions: number;
  dominant: string;
  dominantMillions: number;
  dominantCount: number;
  dominantShare: number;
  median: string;
  medianMillions: number;
  min: string;
  minMillions: number;
  max: string;
  maxMillions: number;
  latest: string;
  latestDate: string | null;
  oldest: string;
  oldestDate: string | null;
  daysSpan: number | null;
  changePct: number | null;
  referenceRaw: string | null;
  referenceMillions: number | null;
  vsReferencePct: number | null;
  inMountList: boolean;
  breakdown: BreakdownEntry[];
  trend: TrendPoint[];
}

export type SortKey = "dominant" | "median" | "mentions" | "values" | "latest" | "name";

export interface MountHighlight {
  object_name: string;
  value: string;
  n_values: number;
}

export interface Highlights {
  most_mentioned_mount: MountHighlight | null;
  most_valued_mount: MountHighlight | null;
  most_dominant_pair: { object_name: string; value: string; count: number } | null;
  most_frequent_value: { value: string; count: number } | null;
  highest_median: MountHighlight | null;
  lowest_median: MountHighlight | null;
  widest_range: { object_name: string; max_value: string } | null;
  latest_observation: { object_name: string; value: string; date: string } | null;
  oldest_observation: { object_name: string; value: string; date: string } | null;
}

export interface Summary {
  generatedAt: string;
  totals: {
    mounts: number;
    messages: number;
    relevant: number;
    mentions: number;
    observations: number;
    withImage: number;
    withReference: number;
    dateMin: string;
    dateMax: string;
    inferenceSeconds: number;
  };
  model: {
    name: string;
    features: number;
    selectedFeatures: number;
    testAccuracy: number;
    testF1: number;
    testAuc: number;
    cvF1: number;
    cvStd: number;
  };
  topValues: { value: string; count: number }[];
  categories: { name: string; count: number }[];
  highlights: Highlights;
}
