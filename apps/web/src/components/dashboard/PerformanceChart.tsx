"use client";

import { useMemo, useState } from "react";
import type { Campaign } from "@/types/campaign";

type PerformanceChartProps = {
  campaigns: Campaign[];
  dateRange: string;
};

const chartWidth = 720;
const chartHeight = 250;
const chartPadding = { top: 20, right: 24, bottom: 30, left: 44 };

export function PerformanceChart({ campaigns, dateRange }: PerformanceChartProps) {
  const [activePoint, setActivePoint] = useState<number | null>(null);
  const points = useMemo(() => {
    const totalSpend = campaigns.reduce((total, item) => total + item.spend, 0);
    const totalClicks = campaigns.reduce((total, item) => total + item.clicks, 0);
    const rangeFactor = dateRange === "7d" ? 0.18 : dateRange === "90d" ? 1.7 : 0.62;

    return Array.from({ length: 7 }, (_, index) => {
      const trend = 0.68 + ((index * 17) % 29) / 100;
      return {
        label: ["١ يونيو", "٥ يونيو", "٩ يونيو", "١٣ يونيو", "١٧ يونيو", "٢١ يونيو", "٢٥ يونيو"][index],
        spend: Math.max(50, Math.round(totalSpend * rangeFactor * trend)),
        clicks: Math.max(20, Math.round(totalClicks * rangeFactor * (0.62 + ((index * 23) % 35) / 100))),
      };
    });
  }, [campaigns, dateRange]);

  const maxValue = Math.max(...points.map((point) => Math.max(point.spend, point.clicks)), 1);
  const innerWidth = chartWidth - chartPadding.left - chartPadding.right;
  const innerHeight = chartHeight - chartPadding.top - chartPadding.bottom;
  const coordinates = points.map((point, index) => ({
    x: chartPadding.left + (innerWidth * index) / (points.length - 1),
    spendY: chartPadding.top + innerHeight * (1 - point.spend / maxValue),
    clicksY: chartPadding.top + innerHeight * (1 - point.clicks / maxValue),
  }));
  const spendLine = coordinates
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.spendY}`)
    .join(" ");
  const clicksLine = coordinates
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.clicksY}`)
    .join(" ");
  const areaPath = `${spendLine} L ${coordinates.at(-1)?.x} ${chartHeight - chartPadding.bottom} L ${chartPadding.left} ${chartHeight - chartPadding.bottom} Z`;

  function updateActivePoint(clientX: number, element: SVGSVGElement) {
    const bounds = element.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - bounds.left) / bounds.width));
    setActivePoint(Math.round(ratio * (points.length - 1)));
  }

  return (
    <section className="rounded-2xl border border-[#27272A] bg-[#121216] p-4 sm:p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[#E4E4E7]">أداء الحملات</h2>
          <p className="mt-1 text-[10px] text-[#71717A]">
            مقارنة الإنفاق والنقرات خلال الفترة المحددة
          </p>
        </div>
        <div className="flex items-center gap-4 text-[10px] text-[#A1A1AA]">
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#6366F1]" />
            الإنفاق
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#10B981]" />
            النقرات
          </span>
        </div>
      </div>

      <div className="relative">
        {activePoint !== null && (
          <div
            className="pointer-events-none absolute z-10 rounded-lg border border-[#27272A] bg-[#09090B]/95 px-3 py-2 text-[10px] shadow-xl"
            style={{
              insetInlineStart: `${(activePoint / (points.length - 1)) * 100}%`,
              top: 0,
            }}
          >
            <p className="mb-1 text-[#A1A1AA]">{points[activePoint].label}</p>
            <p className="tabular-nums text-indigo-300">
              الإنفاق: {points[activePoint].spend.toLocaleString("en-US")} ج.م
            </p>
            <p className="tabular-nums text-emerald-300">
              النقرات: {points[activePoint].clicks.toLocaleString("en-US")}
            </p>
          </div>
        )}
        <svg
          aria-label="مخطط أداء الحملات، الإنفاق والنقرات"
          className="h-[210px] w-full overflow-visible sm:h-[250px]"
          onPointerLeave={() => setActivePoint(null)}
          onPointerMove={(event) => updateActivePoint(event.clientX, event.currentTarget)}
          onFocus={(event) => {
            const pointIndex = Number(event.target.getAttribute("data-index"));
            if (Number.isFinite(pointIndex)) setActivePoint(pointIndex);
          }}
          role="img"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        >
          <defs>
            <linearGradient id="spend-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity=".24" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((line) => {
            const y = chartPadding.top + (innerHeight * line) / 3;
            return (
              <line
                key={line}
                stroke="#27272A"
                strokeDasharray="3 5"
                x1={chartPadding.left}
                x2={chartWidth - chartPadding.right}
                y1={y}
                y2={y}
              />
            );
          })}
          <path d={areaPath} fill="url(#spend-area)" />
          <path d={spendLine} fill="none" stroke="#8183FF" strokeWidth="2.5" />
          <path d={clicksLine} fill="none" stroke="#10B981" strokeWidth="2.5" />
          {coordinates.map((point, index) => (
            <g key={points[index].label}>
              <circle
                cx={point.x}
                cy={point.spendY}
                fill="#09090B"
                r="4.5"
                stroke="#8183FF"
                strokeWidth="2"
                tabIndex={0}
                data-index={index}
                aria-label={`${points[index].label}: إنفاق ${points[index].spend} جنيه`}
              />
              <circle
                cx={point.x}
                cy={point.clicksY}
                fill="#09090B"
                r="4.5"
                stroke="#10B981"
                strokeWidth="2"
                tabIndex={0}
                data-index={index}
                aria-label={`${points[index].label}: ${points[index].clicks} نقرة`}
              />
              <text
                fill="#71717A"
                fontSize="10"
                textAnchor="middle"
                x={point.x}
                y={chartHeight - 7}
              >
                {points[index].label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
