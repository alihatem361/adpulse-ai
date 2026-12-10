"use client";

import {
  Activity,
  BarChart3,
  MousePointer2,
  Wallet,
} from "lucide-react";
import { AiInsightsCard } from "@/components/dashboard/AiInsightsCard";
import { CampaignTable } from "@/components/dashboard/CampaignTable";
import { LiveTrafficFeed } from "@/components/dashboard/LiveTrafficFeed";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import { DashboardShell, useLiveMetrics } from "@/components/layout/DashboardShell";
import { useCampaignsQuery } from "@/hooks/useCampaigns";
import { formatCurrency, formatNumber } from "@/lib/format";
import { useFilterStore } from "@/stores/useFilterStore";

function DashboardContent() {
  const workspaceId = useFilterStore((state) => state.workspaceId);
  const platformFilter = useFilterStore((state) => state.platformFilter);
  const dateRange = useFilterStore((state) => state.dateRange);
  const query = useCampaignsQuery(workspaceId, platformFilter);
  const { events } = useLiveMetrics();
  const campaigns = query.data ?? [];
  const totals = campaigns.reduce(
    (result, campaign) => ({
      spend: result.spend + campaign.spend,
      impressions: result.impressions + campaign.impressions,
      clicks: result.clicks + campaign.clicks,
      revenue: result.revenue + campaign.revenue,
      activeCampaigns:
        result.activeCampaigns + (campaign.status === "ACTIVE" ? 1 : 0),
    }),
    { spend: 0, impressions: 0, clicks: 0, revenue: 0, activeCampaigns: 0 },
  );
  const ctr = totals.impressions
    ? (totals.clicks / totals.impressions) * 100
    : 0;
  const roas = totals.spend ? totals.revenue / totals.spend : 0;
  const value = (amount: number) =>
    query.isLoading || query.isError ? "—" : formatNumber(amount);
  const currency = query.isLoading || query.isError ? "—" : formatCurrency(totals.spend);

  return (
    <div className="space-y-5">
      {query.isError && (
        <div
          className="rounded-xl border border-rose-900/70 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
          role="alert"
        >
          تعذر تحميل بيانات الحملات. {query.error.message}
        </div>
      )}
      {query.isLoading && (
        <p aria-live="polite" className="text-xs text-[#A1A1AA]">
          جارٍ تحميل بيانات مساحة العمل...
        </p>
      )}

      <section
        aria-label="ملخص الأداء"
        className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4"
      >
        <MetricCard
          accent="indigo"
          change={`${totals.activeCampaigns} حملة نشطة`}
          icon={Wallet}
          label="إجمالي الإنفاق"
          value={currency}
        />
        <MetricCard
          accent="violet"
          change={`${campaigns.length} حملة ضمن الفلتر`}
          icon={Activity}
          label="مرات الظهور"
          value={value(totals.impressions)}
        />
        <MetricCard
          accent="green"
          change={`${formatNumber(totals.clicks)} نقرة`}
          icon={MousePointer2}
          label="معدل النقر (CTR)"
          value={query.isLoading || query.isError ? "—" : `${ctr.toFixed(2)}%`}
        />
        <MetricCard
          accent="amber"
          change={query.isLoading || query.isError ? "—" : `${formatCurrency(totals.revenue)} إيراد`}
          icon={BarChart3}
          label="العائد على الإنفاق (ROAS)"
          value={query.isLoading || query.isError ? "—" : `${roas.toFixed(1)}x`}
        />
      </section>

      <section className="grid gap-4 2xl:grid-cols-[minmax(0,1.8fr)_minmax(330px,1fr)]">
        <PerformanceChart campaigns={campaigns} dateRange={dateRange} />
        <AiInsightsCard campaigns={campaigns} />
      </section>

      <section className="grid items-start gap-4 2xl:grid-cols-[minmax(0,1.8fr)_minmax(330px,1fr)]">
        <div className="min-w-0 overflow-hidden rounded-2xl border border-[#27272A] bg-[#121216]">
          <div className="flex items-center justify-between gap-3 border-b border-[#27272A] px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-sm font-bold text-[#E4E4E7]">
                الحملات الإعلانية النشطة
              </h2>
              <p className="mt-1 text-[10px] text-[#71717A]">
                متابعة سريعة لأداء الحملات
              </p>
            </div>
            <span className="rounded-lg border border-[#27272A] bg-[#101014] px-2.5 py-1.5 text-[10px] tabular-nums text-[#A1A1AA]">
              {query.isError ? "—" : `${totals.activeCampaigns} نشطة`}
            </span>
          </div>
          <CampaignTable
            campaigns={campaigns.filter((campaign) => campaign.status === "ACTIVE")}
            limit={5}
          />
        </div>
        <LiveTrafficFeed events={events} />
      </section>
    </div>
  );
}

export default function Home() {
  return (
    <DashboardShell title="نظرة عامة على الأداء">
      <DashboardContent />
    </DashboardShell>
  );
}
