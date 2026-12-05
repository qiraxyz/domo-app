"use client";

import { cn } from "@/lib/format";
import { useLanguage, type Lang } from "@/lib/i18n";

const OPTIONS: { value: Lang; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "id", label: "ID" },
];

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.common.language}
      className={cn(
        "flex h-9 items-center rounded-full border border-white/10 bg-white/[0.03] p-0.5",
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const active = lang === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLang(option.value)}
            aria-pressed={active}
            className={cn(
              "h-7 rounded-full px-2.5 text-[10px] font-semibold tracking-[0.08em] transition",
              active
                ? "bg-amber-300/15 text-amber-100 shadow-[0_0_16px_-6px_rgba(246,196,83,0.6)]"
                : "text-slate-500 hover:text-slate-200",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
