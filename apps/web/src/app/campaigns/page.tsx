"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { CampaignTable } from "@/components/dashboard/CampaignTable";
import { DashboardShell } from "@/components/layout/DashboardShell";
import {
  useCampaignsQuery,
  useDeleteCampaignMutation,
  useToggleCampaignStatusMutation,
} from "@/hooks/useCampaigns";
import { useFilterStore } from "@/stores/useFilterStore";
import type { Campaign, CampaignStatus } from "@/types/campaign";

type StatusFilter = "ALL" | "ACTIVE" | "PAUSED" | "COMPLETED";
const pageSize = 6;
const emptyCampaigns: Campaign[] = [];

function CampaignsContent() {
  const workspaceId = useFilterStore((state) => state.workspaceId);
  const platformFilter = useFilterStore((state) => state.platformFilter);
  const query = useCampaignsQuery(workspaceId, platformFilter);
  const toggleCampaign = useToggleCampaignStatusMutation();
  const deleteCampaign = useDeleteCampaignMutation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(0);

  const campaigns = query.data ?? emptyCampaigns;
  const counts = useMemo(
    () => ({
      ALL: campaigns.length,
      ACTIVE: campaigns.filter((campaign) => campaign.status === "ACTIVE").length,
      PAUSED: campaigns.filter((campaign) => campaign.status === "PAUSED").length,
      COMPLETED: campaigns.filter((campaign) => campaign.status === "COMPLETED").length,
    }),
    [campaigns],
  );
  const filteredCampaigns = useMemo(
    () =>
      campaigns.filter((campaign) => {
        const matchesSearch = campaign.name
          .toLocaleLowerCase("ar")
          .includes(search.trim().toLocaleLowerCase("ar"));
        return (
          matchesSearch &&
          (statusFilter === "ALL" || campaign.status === statusFilter)
        );
      }),
    [campaigns, search, statusFilter],
  );
  const pageCount = Math.max(1, Math.ceil(filteredCampaigns.length / pageSize));
  const pageCampaigns = filteredCampaigns.slice(
    page * pageSize,
    (page + 1) * pageSize,
  );
  const mutationError = toggleCampaign.error || deleteCampaign.error;

  function toggleStatus(campaign: Campaign) {
    const status: CampaignStatus =
      campaign.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    toggleCampaign.mutate({ workspaceId, campaignId: campaign.id, status });
  }

  function removeCampaign(campaign: Campaign) {
    if (!window.confirm(`هل تريد حذف حملة «${campaign.name}»؟`)) return;
    deleteCampaign.mutate({ workspaceId, campaignId: campaign.id });
  }

  function setStatus(nextStatus: StatusFilter) {
    setPage(0);
    setStatusFilter(nextStatus);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative min-w-0 flex-1 xl:max-w-[400px]">
          <Search
            aria-hidden="true"
            className="absolute start-3 top-1/2 -translate-y-1/2 text-[#71717A]"
            size={16}
          />
          <label className="sr-only" htmlFor="campaign-search">
            ابحث باسم الحملة أو المعرّف
          </label>
          <input
            className="h-11 w-full rounded-xl border border-[#27272A] bg-[#121216] pe-4 ps-10 text-xs text-[#E4E4E7] outline-none placeholder:text-[#71717A] focus:border-[#6366F1]"
            id="campaign-search"
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            placeholder="ابحث باسم الحملة أو المعرّف..."
            value={search}
          />
        </div>

        <div
          aria-label="تصفية حسب حالة الحملة"
          className="flex flex-wrap gap-2"
          role="group"
        >
          {(
            [
              ["ALL", "الكل"],
              ["ACTIVE", "نشطة"],
              ["PAUSED", "متوقفة"],
              ["COMPLETED", "مكتملة"],
            ] as const
          ).map(([value, label]) => (
            <button
              aria-pressed={statusFilter === value}
              className={`h-9 rounded-lg border px-3 text-[11px] font-medium transition ${
                statusFilter === value
                  ? "border-[#37376A] bg-[#1C1C37] text-[#E4E4FF]"
                  : "border-[#27272A] bg-[#121216] text-[#A1A1AA] hover:text-[#E4E4E7]"
              }`}
              key={value}
              onClick={() => setStatus(value)}
              type="button"
            >
              {label}
              <span className="ms-1.5 tabular-nums text-[#71717A]">
                {query.isError ? "—" : counts[value]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {(query.isError || mutationError) && (
        <p
          className="rounded-xl border border-rose-900/70 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
          role="alert"
        >
          تعذر تحديث بيانات الحملات.{" "}
          {(query.error || mutationError)?.message}
        </p>
      )}
      {query.isLoading && (
        <p aria-live="polite" className="text-xs text-[#A1A1AA]">
          جارٍ تحميل الحملات...
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-[#27272A] bg-[#121216]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-sm font-bold text-[#E4E4E7]">
              جميع الحملات الإعلانية
            </h2>
            <p className="mt-1 text-[10px] text-[#71717A]">
              تحكم في الحالة والميزانية وتابع الأداء
            </p>
          </div>
          <span className="rounded-lg border border-[#27272A] bg-[#101014] px-3 py-2 text-[10px] tabular-nums text-[#A1A1AA]">
            {query.isError
              ? "—"
              : `عرض ${filteredCampaigns.length === 0 ? 0 : page * pageSize + 1}–${Math.min(
                  (page + 1) * pageSize,
                  filteredCampaigns.length,
                )} من ${filteredCampaigns.length} حملة`}
          </span>
        </div>

        <CampaignTable
          campaigns={pageCampaigns}
          interactive
          onDelete={removeCampaign}
          onToggle={toggleStatus}
          pendingCampaignId={
            toggleCampaign.isPending
              ? toggleCampaign.variables?.campaignId
              : deleteCampaign.isPending
                ? deleteCampaign.variables?.campaignId
                : undefined
          }
        />

        <div className="flex items-center justify-between border-t border-[#27272A] px-4 py-3">
          <p className="text-[10px] text-[#71717A]">
            صفحة <span className="tabular-nums">{page + 1}</span> من{" "}
            <span className="tabular-nums">{pageCount}</span>
          </p>
          <div className="flex gap-1.5">
            <button
              aria-label="الصفحة السابقة"
              className="grid size-8 place-items-center rounded-lg border border-[#27272A] text-[#A1A1AA] transition hover:bg-[#1A1A22] disabled:opacity-40"
              disabled={page === 0}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              type="button"
            >
              <ChevronRight size={15} />
            </button>
            <button
              aria-label="الصفحة التالية"
              className="grid size-8 place-items-center rounded-lg border border-[#27272A] text-[#A1A1AA] transition hover:bg-[#1A1A22] disabled:opacity-40"
              disabled={page >= pageCount - 1}
              onClick={() =>
                setPage((current) => Math.min(pageCount - 1, current + 1))
              }
              type="button"
            >
              <ChevronLeft size={15} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function CampaignsPage() {
  return (
    <DashboardShell title="إدارة الحملات الإعلانية">
      <CampaignsContent />
    </DashboardShell>
  );
}
