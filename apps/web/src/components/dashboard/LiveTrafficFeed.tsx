import { Activity, MousePointer2, ShoppingBag, Sparkles } from "lucide-react";
import { getPlatformClasses, getPlatformLabel } from "@/lib/format";
import type { LiveAdEvent } from "@/types/campaign";

const eventIcons = {
  CLICK: MousePointer2,
  CONVERSION: ShoppingBag,
  IMPRESSION: Activity,
} as const;

const eventLabels = {
  CLICK: "نقرة جديدة",
  CONVERSION: "عملية تحويل",
  IMPRESSION: "مرات ظهور",
} as const;

export function LiveTrafficFeed({ events }: { events: LiveAdEvent[] }) {
  return (
    <section className="rounded-2xl border border-[#27272A] bg-[#121216] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles aria-hidden="true" className="text-emerald-300" size={16} />
          <h2 className="text-sm font-bold text-[#E4E4E7]">الحركة المباشرة</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/50 px-2 py-1 text-[9px] font-semibold text-emerald-300">
          <span className="size-1.5 animate-pulse rounded-full bg-[#10B981]" />
          LIVE
        </span>
      </div>

      {events.length === 0 ? (
        <div className="grid min-h-44 place-items-center rounded-xl border border-dashed border-[#27272A] bg-[#101014] px-4 text-center">
          <div>
            <span className="mx-auto grid size-9 place-items-center rounded-full bg-emerald-950/50 text-emerald-300">
              <Activity aria-hidden="true" size={16} />
            </span>
            <p className="mt-3 text-xs font-medium text-[#D4D4D8]">
              بانتظار النشاط القادم
            </p>
            <p className="mt-1 text-[10px] text-[#71717A]">
              تظهر الأحداث الجديدة هنا تلقائياً
            </p>
          </div>
        </div>
      ) : (
        <ul aria-live="polite" className="space-y-2.5">
          {events.map((event) => {
            const Icon = eventIcons[event.kind];
            return (
              <li
                className="flex items-start gap-3 rounded-xl border border-[#202027] bg-[#101014] p-3"
                key={event.id}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-950/50 text-emerald-300">
                  <Icon aria-hidden="true" size={14} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-[#E4E4E7]">
                      {eventLabels[event.kind]}
                    </p>
                    <time
                      className="shrink-0 text-[9px] text-[#71717A]"
                      dateTime={event.createdAt}
                    >
                      الآن
                    </time>
                  </div>
                  <p className="mt-1 truncate text-[10px] text-[#A1A1AA]">
                    {event.campaignName}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] tabular-nums text-[#71717A]">
                    <span
                      className={`rounded border px-1.5 py-0.5 ${getPlatformClasses(
                        event.platform,
                      )}`}
                    >
                      {getPlatformLabel(event.platform)}
                    </span>
                    <span>+{event.clicks} نقرة</span>
                    <span>+{event.impressions} ظهور</span>
                    <span className="text-emerald-300">
                      +{event.spend.toFixed(0)} ج.م
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
