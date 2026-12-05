"use client";

import Image from "next/image";

import { categoryMeta } from "@/lib/categories";
import { cn, formatDate, formatGold, formatNumber, formatPct } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import type { Mount, SortKey } from "@/lib/types";

import { ArrowDownIcon, ArrowUpDownIcon, ImageOffIcon } from "./icons";

interface MountTableProps {
  mounts: Mount[];
  sort: SortKey;
  onSort: (sort: SortKey) => void;
  onSelect: (mount: Mount) => void;
}

interface HeaderCellProps {
  label: string;
  sortKey?: SortKey;
  current: SortKey;
  onSort: (sort: SortKey) => void;
  align?: "left" | "right" | "center";
}

function HeaderCell({ label, sortKey, current, onSort, align = "left" }: HeaderCellProps) {
  const active = sortKey === current;
  const alignment =
    align === "right" ? "justify-end text-right" : align === "center" ? "justify-center text-center" : "justify-start text-left";

  return (
    <th
      scope="col"
      aria-sort={active ? "descending" : "none"}
      className="border-b border-white/[0.08] bg-[#0a1120]/95 px-3 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 backdrop-blur"
    >
      {sortKey ? (
        <button
          type="button"
          onClick={() => onSort(sortKey)}
          className={cn(
            "inline-flex w-full items-center gap-1.5 transition-colors hover:text-slate-200",
            alignment,
            active && "text-amber-200",
          )}
        >
          {label}
          {active ? (
            <ArrowDownIcon className="h-3 w-3" />
          ) : (
            <ArrowUpDownIcon className="h-3 w-3 opacity-40" />
          )}
        </button>
      ) : (
        <span className={cn("inline-flex w-full", alignment)}>{label}</span>
      )}
    </th>
  );
}

export function MountTable({ mounts, sort, onSort, onSelect }: MountTableProps) {
  const { locale, t } = useLanguage();

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a1120]/60">
      <div className="max-h-[74vh] overflow-auto">
        <table className="w-full min-w-[1020px] border-separate border-spacing-0 text-left text-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              <HeaderCell label="#" current={sort} onSort={onSort} align="center" />
              <HeaderCell label="Mount" sortKey="name" current={sort} onSort={onSort} />
              <HeaderCell label={t.table.dominant} sortKey="dominant" current={sort} onSort={onSort} align="right" />
              <HeaderCell label={t.table.median} sortKey="median" current={sort} onSort={onSort} align="right" />
              <HeaderCell label={t.table.lowest} current={sort} onSort={onSort} align="right" />
              <HeaderCell label={t.table.highest} current={sort} onSort={onSort} align="right" />
              <HeaderCell label={t.table.latest} sortKey="latest" current={sort} onSort={onSort} align="right" />
              <HeaderCell label={t.table.values} sortKey="values" current={sort} onSort={onSort} align="right" />
              <HeaderCell label={t.table.mentions} sortKey="mentions" current={sort} onSort={onSort} align="right" />
              <HeaderCell label={t.table.change} current={sort} onSort={onSort} align="right" />
            </tr>
          </thead>
          <tbody>
            {mounts.map((mount, index) => {
              const meta = categoryMeta(mount.category);
              const change = mount.changePct;
              return (
                <tr
                  key={mount.id}
                  onClick={() => onSelect(mount)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelect(mount);
                    }
                  }}
                  tabIndex={0}
                  className="group cursor-pointer border-b border-white/[0.04] outline-none transition-colors last:border-0 hover:bg-white/[0.03] focus-visible:bg-white/[0.05]"
                >
                  <td className="px-3 py-2.5 text-center text-[11px] tabular-nums text-slate-600">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.03]">
                        {mount.image ? (
                          <Image
                            src={mount.image}
                            alt=""
                            width={40}
                            height={40}
                            unoptimized
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <ImageOffIcon className="h-4 w-4 text-slate-600" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-200 transition-colors group-hover:text-amber-200">
                          {mount.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                          <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
                          {mount.category}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="gold-text text-[15px] font-bold tabular-nums">{formatGold(mount.dominant)}</span>
                    <p className="text-[10px] text-slate-600">{formatNumber(mount.dominantCount, locale)}×</p>
                  </td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums text-slate-300">
                    {formatGold(mount.median)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-slate-400">{formatGold(mount.min)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-slate-400">{formatGold(mount.max)}</td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="tabular-nums text-slate-300">{formatGold(mount.latest)}</span>
                    <p className="text-[10px] text-slate-600">{formatDate(mount.latestDate, locale)}</p>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-slate-300">{formatNumber(mount.nValues, locale)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-slate-400">{formatNumber(mount.nMentions, locale)}</td>
                  <td className="px-3 py-2.5 text-right">
                    <span
                      className={cn(
                        "inline-block rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                        change === null
                          ? "text-slate-600"
                          : change > 0
                            ? "bg-emerald-400/10 text-emerald-300"
                            : change < 0
                              ? "bg-rose-400/10 text-rose-300"
                              : "text-slate-500",
                      )}
                    >
                      {change === null ? "—" : formatPct(change, 1, true, locale)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
