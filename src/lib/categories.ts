export interface CategoryMeta {
  dot: string;
  chip: string;
  soft: string;
  text: string;
}

export const CATEGORY_META: Record<string, CategoryMeta> = {
  "Cash Shop (Permanent)": {
    dot: "bg-sky-400",
    chip: "border-sky-400/25 bg-sky-400/10 text-sky-200",
    soft: "from-sky-400/15",
    text: "text-sky-300",
  },
  "Cash Shop (Limited)": {
    dot: "bg-cyan-400",
    chip: "border-cyan-400/25 bg-cyan-400/10 text-cyan-200",
    soft: "from-cyan-400/15",
    text: "text-cyan-300",
  },
  "Grand / Anime": {
    dot: "bg-violet-400",
    chip: "border-violet-400/25 bg-violet-400/10 text-violet-200",
    soft: "from-violet-400/15",
    text: "text-violet-300",
  },
  "Black Market": {
    dot: "bg-rose-400",
    chip: "border-rose-400/25 bg-rose-400/10 text-rose-200",
    soft: "from-rose-400/15",
    text: "text-rose-300",
  },
  "Guild Battlepass": {
    dot: "bg-emerald-400",
    chip: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
    soft: "from-emerald-400/15",
    text: "text-emerald-300",
  },
  "Guild Season": {
    dot: "bg-teal-400",
    chip: "border-teal-400/25 bg-teal-400/10 text-teal-200",
    soft: "from-teal-400/15",
    text: "text-teal-300",
  },
  "Spring / Easter": {
    dot: "bg-pink-400",
    chip: "border-pink-400/25 bg-pink-400/10 text-pink-200",
    soft: "from-pink-400/15",
    text: "text-pink-300",
  },
  Summer: {
    dot: "bg-amber-400",
    chip: "border-amber-400/25 bg-amber-400/10 text-amber-200",
    soft: "from-amber-400/15",
    text: "text-amber-300",
  },
  Halloween: {
    dot: "bg-orange-400",
    chip: "border-orange-400/25 bg-orange-400/10 text-orange-200",
    soft: "from-orange-400/15",
    text: "text-orange-300",
  },
  Holiday: {
    dot: "bg-red-400",
    chip: "border-red-400/25 bg-red-400/10 text-red-200",
    soft: "from-red-400/15",
    text: "text-red-300",
  },
  Valentines: {
    dot: "bg-fuchsia-400",
    chip: "border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-200",
    soft: "from-fuchsia-400/15",
    text: "text-fuchsia-300",
  },
  "Superhero / Galactic": {
    dot: "bg-indigo-400",
    chip: "border-indigo-400/25 bg-indigo-400/10 text-indigo-200",
    soft: "from-indigo-400/15",
    text: "text-indigo-300",
  },
  "Admin Abuse (AA)": {
    dot: "bg-lime-400",
    chip: "border-lime-400/25 bg-lime-400/10 text-lime-200",
    soft: "from-lime-400/15",
    text: "text-lime-300",
  },
  "Merch Shop": {
    dot: "bg-yellow-400",
    chip: "border-yellow-400/25 bg-yellow-400/10 text-yellow-200",
    soft: "from-yellow-400/15",
    text: "text-yellow-300",
  },
  Special: {
    dot: "bg-purple-400",
    chip: "border-purple-400/25 bg-purple-400/10 text-purple-200",
    soft: "from-purple-400/15",
    text: "text-purple-300",
  },
  Uncatalogued: {
    dot: "bg-slate-500",
    chip: "border-slate-400/20 bg-slate-400/10 text-slate-300",
    soft: "from-slate-400/10",
    text: "text-slate-400",
  },
};

export function categoryMeta(name: string): CategoryMeta {
  return CATEGORY_META[name] ?? CATEGORY_META.Uncatalogued;
}
