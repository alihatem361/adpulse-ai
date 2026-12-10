"use client";

import { Pause, Play, Trash2 } from "lucide-react";
import {
  formatCurrency,
  formatNumber,
  getPlatformClasses,
  getPlatformLabel,
  getStatusClasses,
  getStatusLabel,
} from "@/lib/format";
import type { Campaign } from "@/types/campaign";

type CampaignTableProps = {
  campaigns: Campaign[];
  interactive?: boolean;
  limit?: number;
  onToggle?: (campaign: Campaign) => void;
  onDelete?: (campaign: Campaign) => void;
  pendingCampaignId?: string;
};

export function CampaignTable({
  campaigns,
  interactive = false,
  limit,
  onToggle,
  onDelete,
  pendingCampaignId,
}: CampaignTableProps) {
  const visibleCampaigns = limit ? campaigns.slice(0, limit) : campaigns;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[790px] border-collapse text-start">
        <thead>
          <tr className="border-b border-[#27272A] text-[10px] font-medium text-[#71717A]">
            <th className="px-3 py-3 text-start font-medium">اسم الحملة & التاريخ</th>
            <th className="px-3 py-3 text-center font-medium">المنصة</th>
            <th className="px-3 py-3 text-center font-medium">الحالة</th>
            <th className="px-3 py-3 text-center font-medium">الميزانية اليومية</th>
            <th className="px-3 py-3 text-center font-medium">الإنفاق الفعلي</th>
            <th className="px-3 py-3 text-center font-medium">النقرات / CTR</th>
            <th className="px-3 py-3 text-center font-medium">ROAS</th>
            {interactive && <th className="px-3 py-3 text-center font-medium">إجراءات</th>}
          </tr>
        </thead>
        <tbody>
          {visibleCampaigns.map((campaign) => {
            const ctr =
              campaign.impressions > 0
                ? (campaign.clicks / campaign.impressions) * 100
                : 0;
            const roas =
              campaign.spend > 0 ? campaign.revenue / campaign.spend : 0;
            const pending = pendingCampaignId === campaign.id;
            return (
              <tr
                className="border-b border-[#1F1F26] last:border-0 hover:bg-white/[0.015]"
                key={campaign.id}
              >
                <td className="max-w-[260px] px-3 py-3.5">
                  <p className="truncate text-xs font-semibold text-[#E4E4E7]">
                    {campaign.name}
                  </p>
                  <p className="mt-1 text-[10px] text-[#71717A]">
                    {new Intl.DateTimeFormat("ar-EG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(campaign.createdAt))}
                  </p>
                </td>
                <td className="px-3 py-3.5 text-center">
                  <span
                    className={`inline-flex rounded-md border px-2.5 py-1 text-[10px] font-semibold ${getPlatformClasses(
                      campaign.platform,
                    )}`}
                  >
                    {getPlatformLabel(campaign.platform)}
                  </span>
                </td>
                <td className="px-3 py-3.5 text-center">
                  <span
                    className={`inline-flex rounded-md border px-2.5 py-1 text-[10px] font-semibold ${getStatusClasses(
                      campaign.status,
                    )}`}
                  >
                    {getStatusLabel(campaign.status)}
                  </span>
                </td>
                <td className="px-3 py-3.5 text-center text-[11px] tabular-nums text-[#D4D4D8]">
                  {formatCurrency(campaign.dailyBudget)}
                </td>
                <td className="px-3 py-3.5 text-center text-[11px] tabular-nums text-[#D4D4D8]">
                  {formatCurrency(campaign.spend)}
                </td>
                <td className="px-3 py-3.5 text-center">
                  <span className="block text-[11px] tabular-nums text-[#E4E4E7]">
                    {formatNumber(campaign.clicks)}
                  </span>
                  <span className="mt-1 block text-[9px] tabular-nums text-[#71717A]">
                    {ctr.toFixed(2)}%
                  </span>
                </td>
                <td className="px-3 py-3.5 text-center text-xs font-bold tabular-nums text-emerald-300">
                  {roas.toFixed(1)}x
                </td>
                {interactive && (
                  <td className="px-3 py-3.5">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        aria-label={
                          campaign.status === "ACTIVE"
                            ? `إيقاف ${campaign.name}`
                            : `تشغيل ${campaign.name}`
                        }
                        className="grid size-8 place-items-center rounded-lg text-[#A1A1AA] transition hover:bg-[#1A1A22] hover:text-[#E4E4E7] disabled:opacity-50"
                        disabled={pending || campaign.status === "COMPLETED"}
                        onClick={() => onToggle?.(campaign)}
                        type="button"
                      >
                        {campaign.status === "ACTIVE" ? (
                          <Pause aria-hidden="true" size={14} />
                        ) : (
                          <Play aria-hidden="true" size={14} />
                        )}
                      </button>
                      <button
                        aria-label={`حذف ${campaign.name}`}
                        className="grid size-8 place-items-center rounded-lg text-[#71717A] transition hover:bg-rose-950/40 hover:text-rose-300 disabled:opacity-50"
                        disabled={pending}
                        onClick={() => onDelete?.(campaign)}
                        type="button"
                      >
                        <Trash2 aria-hidden="true" size={14} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {visibleCampaigns.length === 0 && (
        <div className="px-4 py-12 text-center">
          <p className="text-sm font-semibold text-[#D4D4D8]">لا توجد حملات هنا</p>
          <p className="mt-2 text-xs text-[#71717A]">
            جرّب تغيير الفلاتر أو أنشئ حملة جديدة.
          </p>
        </div>
      )}
    </div>
  );
}
