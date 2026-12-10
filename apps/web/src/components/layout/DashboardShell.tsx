"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  Menu,
  Megaphone,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { CreateCampaignModal } from "@/components/modals/CreateCampaignModal";
import { useLiveMetricsStream } from "@/hooks/useLiveMetricsStream";
import {
  platformOptions,
  useFilterStore,
  workspaces,
  type DateRange,
} from "@/stores/useFilterStore";
import type { LiveAdEvent } from "@/types/campaign";

const navItems = [
  { href: "/", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/campaigns", label: "الحملات الإعلانية", icon: Megaphone },
  { href: "/ai-insights", label: "تحليلات الذكاء الاصطناعي", icon: Sparkles },
  { href: "/reports", label: "التقارير المجدولة", icon: CalendarDays },
  { href: "/reports#settings", label: "الإعدادات", icon: Settings },
];

const LiveMetricsContext = createContext<{
  events: LiveAdEvent[];
  isConnected: boolean;
}>({ events: [], isConnected: false });

export function useLiveMetrics() {
  return useContext(LiveMetricsContext);
}

type DashboardShellProps = {
  title: string;
  children: ReactNode;
};

function SidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const workspaceId = useFilterStore((state) => state.workspaceId);
  const workspaceName = useFilterStore((state) => state.workspaceName);
  const setWorkspace = useFilterStore((state) => state.setWorkspace);
  const [hash, setHash] = useState("");

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  return (
    <>
      <div className="flex items-center gap-3 px-5 pb-6 pt-7">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#6366F1] text-sm font-bold text-white shadow-[0_8px_24px_rgba(99,102,241,0.28)]">
          A
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#FAFAFA]">AdPulse AI</p>
          <p className="mt-0.5 text-[10px] text-[#71717A]">AdTech · تحليلات ذكية</p>
        </div>
      </div>

      <div className="mx-4 rounded-xl border border-[#27272A] bg-[#121216] p-3">
        <label
          className="mb-2 block text-[10px] font-medium text-[#71717A]"
          htmlFor="workspace-select"
        >
          مساحة العمل الحالية
        </label>
        <div className="relative">
          <select
            className="w-full appearance-none rounded-lg border border-[#27272A] bg-[#101014] py-2.5 pe-8 ps-3 text-start text-xs text-[#D4D4D8] outline-none transition focus:border-[#6366F1]"
            id="workspace-select"
            onChange={(event) => setWorkspace(event.target.value)}
            value={workspaceId}
          >
            <option key={workspaceId} value={workspaceId}>
              {workspaceName}
            </option>
            {workspaces
              .filter((workspace) => workspace.id !== workspaceId)
              .map((workspace) => (
              <option key={workspace.id} value={workspace.id}>
                {workspace.name}
              </option>
              ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-[#71717A]"
            size={14}
          />
        </div>
      </div>

      <nav aria-label="التنقل الرئيسي" className="mt-7 flex-1 px-4">
        <p className="mb-3 px-3 text-[10px] font-semibold text-[#52525B]">
          القائمة الرئيسية
        </p>
        <ul className="space-y-1.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : href === "/reports#settings"
                  ? pathname === "/reports" && hash === "#settings"
                : href.startsWith("/reports")
                  ? pathname === "/reports" && hash !== "#settings"
                  : pathname === href;
            return (
              <li key={label}>
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-xs font-medium transition ${
                    active
                      ? "bg-[#1C1C37] text-[#E4E4FF]"
                      : "text-[#A1A1AA] hover:bg-[#17171E] hover:text-[#E4E4E7]"
                  }`}
                  href={href}
                  onClick={onNavigate}
                >
                  <Icon
                    aria-hidden="true"
                    className={active ? "text-[#8183FF]" : "text-[#71717A]"}
                    size={17}
                  />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mx-4 mb-4 flex items-center gap-3 rounded-xl border border-[#27272A] bg-[#121216] p-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#231A36] text-xs font-bold text-[#C4B5FD]">
          ع
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[#E4E4E7]">علي حاتم</p>
          <p className="mt-0.5 truncate text-[10px] text-[#71717A]">
            مدير تسويق رقمي
          </p>
        </div>
      </div>
    </>
  );
}

const dateRanges: { value: DateRange; label: string }[] = [
  { value: "7d", label: "7 أيام" },
  { value: "30d", label: "30 يوم" },
  { value: "90d", label: "90 يوم" },
];

export function DashboardShell({ title, children }: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { events, isConnected } = useLiveMetricsStream();
  const dateRange = useFilterStore((state) => state.dateRange);
  const setDateRange = useFilterStore((state) => state.setDateRange);
  const platformFilter = useFilterStore((state) => state.platformFilter);
  const setPlatformFilter = useFilterStore((state) => state.setPlatformFilter);
  const openCreateModal = useFilterStore((state) => state.openCreateModal);

  return (
    <LiveMetricsContext.Provider value={{ events, isConnected }}>
      <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] xl:ms-[260px]">
        <aside className="fixed inset-y-0 right-0 z-30 hidden w-[260px] flex-col border-s border-[#27272A] bg-[#101014] xl:flex">
          <SidebarContent />
        </aside>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 xl:hidden">
            <button
              aria-label="إغلاق القائمة"
              className="absolute inset-0 bg-black/70"
              onClick={() => setMobileMenuOpen(false)}
              type="button"
            />
            <aside className="absolute inset-y-0 right-0 flex w-[min(86vw,300px)] flex-col border-s border-[#27272A] bg-[#101014] shadow-2xl">
              <button
                aria-label="إغلاق القائمة"
                className="absolute left-3 top-4 grid size-9 place-items-center rounded-lg border border-[#27272A] text-[#A1A1AA]"
                onClick={() => setMobileMenuOpen(false)}
                type="button"
              >
                <X size={17} />
              </button>
              <SidebarContent onNavigate={() => setMobileMenuOpen(false)} />
            </aside>
          </div>
        )}

        <div className="mx-auto min-h-screen max-w-[1680px] px-4 pb-8 pt-5 sm:px-6 lg:px-[26px]">
          <header className="mb-6 flex flex-col gap-5 border-b border-[#1F1F26] pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  aria-expanded={mobileMenuOpen}
                  aria-label="فتح القائمة"
                  className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#27272A] bg-[#121216] text-[#D4D4D8] xl:hidden"
                  onClick={() => setMobileMenuOpen(true)}
                  type="button"
                >
                  <Menu size={18} />
                </button>
                <div className="min-w-0">
                  <h1 className="truncate text-lg font-bold text-[#FAFAFA] sm:text-xl">
                    {title}
                  </h1>
                  <p className="mt-1 text-[11px] text-[#71717A]">
                    نظرة عامة على أداء مساحة العمل
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-semibold sm:text-[11px] ${
                  isConnected
                    ? "border-emerald-900/70 bg-emerald-950/50 text-emerald-300"
                    : "border-zinc-700 bg-zinc-900 text-zinc-400"
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    isConnected
                      ? "animate-pulse bg-[#10B981]"
                      : "bg-zinc-500"
                  }`}
                />
                متصل لحظياً (SSE Live)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div
                aria-label="الفترة الزمنية"
                className="flex h-10 items-center rounded-xl border border-[#27272A] bg-[#121216] p-1"
                role="group"
              >
                {dateRanges.map((range) => (
                  <button
                    aria-pressed={dateRange === range.value}
                    className={`h-8 rounded-lg px-2.5 text-[10px] font-medium transition sm:px-3 ${
                      dateRange === range.value
                        ? "bg-[#1C1C37] text-[#C7C7FF]"
                        : "text-[#A1A1AA] hover:text-white"
                    }`}
                    key={range.value}
                    onClick={() => setDateRange(range.value)}
                    type="button"
                  >
                    {range.label}
                  </button>
                ))}
              </div>

              <label className="sr-only" htmlFor="platform-filter">
                تصفية المنصة
              </label>
              <select
                className="h-10 min-w-32 rounded-xl border border-[#27272A] bg-[#121216] px-3 text-start text-[11px] text-[#D4D4D8] outline-none focus:border-[#6366F1]"
                id="platform-filter"
                onChange={(event) =>
                  setPlatformFilter(event.target.value as typeof platformFilter)
                }
                value={platformFilter}
              >
                {platformOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <button
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6366F1] px-4 text-[11px] font-bold text-white shadow-[0_8px_20px_rgba(99,102,241,0.18)] transition hover:bg-[#7779F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                onClick={openCreateModal}
                type="button"
              >
                <span className="text-base leading-none">+</span>
                <span>إنشاء حملة جديدة</span>
              </button>
            </div>
          </header>

          <main className="min-w-0">{children}</main>
        </div>
        <CreateCampaignModal />
      </div>
    </LiveMetricsContext.Provider>
  );
}
