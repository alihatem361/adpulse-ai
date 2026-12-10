import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: string;
  change: string;
  icon: LucideIcon;
  accent?: "indigo" | "green" | "amber" | "violet";
};

const accents = {
  indigo: "bg-indigo-500/10 text-indigo-300",
  green: "bg-emerald-500/10 text-emerald-300",
  amber: "bg-amber-500/10 text-amber-300",
  violet: "bg-violet-500/10 text-violet-300",
} as const;

export function MetricCard({
  label,
  value,
  change,
  icon: Icon,
  accent = "indigo",
}: MetricCardProps) {
  return (
    <article className="rounded-2xl border border-[#27272A] bg-[#121216] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-[#A1A1AA] sm:text-sm">{label}</p>
        <span className={`grid size-9 place-items-center rounded-lg ${accents[accent]}`}>
          <Icon aria-hidden="true" size={17} />
        </span>
      </div>
      <p className="mt-5 text-2xl font-bold tabular-nums text-[#FAFAFA] sm:text-[27px]">
        {value}
      </p>
      <p className="mt-2 text-[10px] text-emerald-300 sm:text-xs">
        <span className="font-semibold tabular-nums">{change}</span>
        <span className="ms-1 text-[#71717A]">مقارنة بالفترة السابقة</span>
      </p>
    </article>
  );
}
