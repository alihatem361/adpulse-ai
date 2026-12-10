"use client";

import { useState, type FormEvent } from "react";
import {
  BarChart3,
  BellRing,
  Check,
  Download,
  FileSpreadsheet,
  Link2,
  Radio,
  Save,
  Settings,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useCampaignsQuery } from "@/hooks/useCampaigns";
import { formatCurrency } from "@/lib/format";
import { useFilterStore } from "@/stores/useFilterStore";
import type { Campaign } from "@/types/campaign";

const reports = [
  {
    id: "weekly",
    title: "التقرير الأسبوعي الشامل",
    format: "PDF / CSV",
    description: "يُرسل كل أحد الساعة 9:00 ص إلى فريق التسويق",
    icon: FileSpreadsheet,
    tone: "text-indigo-300 bg-indigo-500/10",
  },
  {
    id: "monthly",
    title: "تقرير الأداء الشهري للإدارة",
    format: "CSV",
    description: "ملخص الإنفاق والعائد على الاستثمار لكل المنصات",
    icon: BarChart3,
    tone: "text-violet-300 bg-violet-500/10",
  },
  {
    id: "alerts",
    title: "تنبيهات تجاوز الميزانية اللحظية",
    format: "CSV",
    description: "إشعار فوري عند وصول الإنفاق إلى 85%",
    icon: BellRing,
    tone: "text-amber-300 bg-amber-500/10",
  },
];

const integrations = [
  { name: "Traffic Simulator", hint: "Live Engine", connected: true },
  { name: "Meta Marketing API", hint: "", connected: false },
  { name: "Google Ads API", hint: "", connected: false },
  { name: "TikTok Business API", hint: "", connected: false },
];

function quoteCsv(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function createCsv(title: string, workspaceName: string, campaigns: Campaign[]) {
  const rows = [
    ["التقرير", title],
    ["مساحة العمل", workspaceName],
    ["تاريخ التصدير", new Date().toLocaleString("ar-EG")],
    [],
    [
      "اسم الحملة",
      "المنصة",
      "الحالة",
      "الميزانية اليومية (ج.م)",
      "الإنفاق (ج.م)",
      "مرات الظهور",
      "النقرات",
      "التحويلات",
      "الإيراد (ج.م)",
    ],
    ...campaigns.map((campaign) => [
      campaign.name,
      campaign.platform,
      campaign.status,
      campaign.dailyBudget,
      campaign.spend,
      campaign.impressions,
      campaign.clicks,
      campaign.conversions,
      campaign.revenue,
    ]),
  ];
  return `\uFEFF${rows.map((row) => row.map(quoteCsv).join(",")).join("\r\n")}`;
}

function ReportsContent() {
  const workspaceId = useFilterStore((state) => state.workspaceId);
  const workspaceName = useFilterStore((state) => state.workspaceName);
  const setWorkspaceName = useFilterStore((state) => state.setWorkspaceName);
  const query = useCampaignsQuery(workspaceId, "ALL");
  const [nameDraft, setNameDraft] = useState(workspaceName);
  const [currency, setCurrency] = useState("EGP");
  const [saveMessage, setSaveMessage] = useState("");
  const [exportMessage, setExportMessage] = useState("");

  function downloadReport(title: string, reportId: string) {
    if (query.isError) {
      setExportMessage("تعذر تحميل بيانات التقرير. حاول مرة أخرى.");
      return;
    }
    if (query.isLoading || !query.data) {
      setExportMessage("جارٍ تحميل البيانات. حاول التصدير بعد لحظات.");
      return;
    }

    const csv = createCsv(title, workspaceName, query.data);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `adpulse-${reportId}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportMessage(`تم تنزيل ${title} بصيغة CSV.`);
  }

  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = nameDraft.trim();
    if (trimmedName.length < 2) {
      setSaveMessage("اسم مساحة العمل يجب أن يحتوي على حرفين على الأقل.");
      return;
    }
    setWorkspaceName(trimmedName);
    setSaveMessage(`تم حفظ إعدادات ${trimmedName} · ${currency}.`);
  }

  return (
    <div className="space-y-6">
      <section aria-labelledby="scheduled-reports-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              className="text-base font-bold text-[#FAFAFA]"
              id="scheduled-reports-title"
            >
              التقارير المجدولة
            </h2>
            <p className="mt-1 text-[11px] text-[#71717A]">
              تصدير تقارير مساحة العمل بصيغة CSV متوافقة مع Excel
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-900/60 bg-emerald-950/30 px-2.5 py-1.5 text-[9px] font-semibold text-emerald-300">
            <Radio aria-hidden="true" size={12} />
            مُحدّث تلقائياً (ISR 60s)
          </span>
        </div>

        <div className="grid gap-3 xl:grid-cols-3">
          {reports.map(({ id, title, format, description, icon: Icon, tone }) => (
            <article
              className="flex min-h-[205px] flex-col rounded-2xl border border-[#27272A] bg-[#121216] p-4 sm:p-5"
              key={id}
            >
              <div className="flex items-start justify-between gap-3">
                <span className={`grid size-10 place-items-center rounded-xl ${tone}`}>
                  <Icon aria-hidden="true" size={18} />
                </span>
                <span className="rounded-md border border-[#27272A] bg-[#101014] px-2 py-1 text-[9px] font-semibold text-[#A1A1AA]">
                  {format}
                </span>
              </div>
              <h3 className="mt-4 text-sm font-bold text-[#E4E4E7]">{title}</h3>
              <p className="mt-2 flex-1 text-xs leading-6 text-[#A1A1AA]">
                {description}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/50 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                  <span className="size-1.5 rounded-full bg-[#10B981]" />
                  مُفعّل
                </span>
                <button
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#27272A] bg-[#1A1A22] px-3 text-[10px] font-semibold text-[#D4D4D8] transition hover:border-[#6366F1]/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={query.isLoading}
                  onClick={() => downloadReport(title, id)}
                  type="button"
                >
                  <Download aria-hidden="true" size={13} />
                  تحميل الآن
                </button>
              </div>
            </article>
          ))}
        </div>
        <p aria-live="polite" className="mt-3 min-h-5 text-[10px] text-[#A1A1AA]">
          {exportMessage}
        </p>
      </section>

      <section
        aria-labelledby="workspace-settings-title"
        className="rounded-2xl border border-[#27272A] bg-[#121216] p-4 sm:p-6"
        id="settings"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2
              className="text-base font-bold text-[#FAFAFA]"
              id="workspace-settings-title"
            >
              إعدادات مساحة العمل
            </h2>
            <p className="mt-1 text-[11px] text-[#71717A]">
              إعدادات محلية تجريبية حتى ربط الخادم
            </p>
          </div>
          <span className="grid size-9 place-items-center rounded-xl bg-[#1C1C37] text-[#A5B4FC]">
            <Settings aria-hidden="true" size={16} />
          </span>
        </div>

        <form className="space-y-5" onSubmit={saveSettings}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label
                className="mb-2 block text-xs font-semibold text-[#D4D4D8]"
                htmlFor="settings-workspace-name"
              >
                اسم مساحة العمل
              </label>
              <input
                className="h-11 w-full rounded-xl border border-[#27272A] bg-[#101014] px-3 text-xs text-[#E4E4E7] outline-none focus:border-[#6366F1]"
                id="settings-workspace-name"
                onChange={(event) => setNameDraft(event.target.value)}
                value={nameDraft}
              />
            </div>
            <div>
              <label
                className="mb-2 block text-xs font-semibold text-[#D4D4D8]"
                htmlFor="settings-currency"
              >
                العملة الافتراضية
              </label>
              <select
                className="h-11 w-full rounded-xl border border-[#27272A] bg-[#101014] px-3 text-xs text-[#E4E4E7] outline-none focus:border-[#6366F1]"
                id="settings-currency"
                onChange={(event) => setCurrency(event.target.value)}
                value={currency}
              >
                <option value="EGP">الجنيه المصري (EGP)</option>
                <option value="USD">الدولار الأمريكي (USD)</option>
                <option value="SAR">الريال السعودي (SAR)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <Link2 aria-hidden="true" className="text-[#A5B4FC]" size={15} />
              <h3 className="text-xs font-semibold text-[#E4E4E7]">
                ربط المنصات الإعلانية (Ad Platform Adapters)
              </h3>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 2xl:grid-cols-4">
              {integrations.map((integration) => (
                <div
                  className={`flex min-h-[88px] flex-col justify-between rounded-xl border bg-[#101014] p-3 ${
                    integration.connected
                      ? "border-emerald-900/70"
                      : "border-[#27272A]"
                  }`}
                  key={integration.name}
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={`mt-1 size-2 shrink-0 rounded-full ${
                        integration.connected ? "bg-[#10B981]" : "bg-[#52525B]"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#E4E4E7]">
                        {integration.name}
                      </p>
                      {integration.hint && (
                        <p className="mt-0.5 text-[9px] text-[#71717A]">
                          {integration.hint}
                        </p>
                      )}
                    </div>
                  </div>
                  {integration.connected ? (
                    <span className="inline-flex w-fit items-center gap-1 rounded-md bg-emerald-950/50 px-2 py-1 text-[9px] font-semibold text-emerald-300">
                      <Check aria-hidden="true" size={11} />
                      متصل
                    </span>
                  ) : (
                    <button
                      className="mt-2 h-7 w-fit rounded-lg border border-[#3F3F46] px-2.5 text-[9px] text-[#A1A1AA] disabled:cursor-not-allowed"
                      disabled
                      title="سيتم تفعيل الربط بعد إعداد backend"
                      type="button"
                    >
                      جاهز للربط
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {(saveMessage || query.isError) && (
            <p
              aria-live="polite"
              className={`text-xs ${
                query.isError || saveMessage.includes("يجب")
                  ? "text-rose-300"
                  : "text-emerald-300"
              }`}
              role="status"
            >
              {query.isError
                ? `تعذر تحميل الحملات: ${query.error.message}`
                : saveMessage}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A] pt-4">
            <p className="text-[10px] text-[#71717A]">
              {query.data?.length ?? 0} حملة · متوسط الميزانية اليومية{" "}
              {formatCurrency(
                query.data?.length
                  ? query.data.reduce((sum, campaign) => sum + campaign.dailyBudget, 0) /
                      query.data.length
                  : 0,
              )}
            </p>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#6366F1] px-4 text-xs font-bold text-white transition hover:bg-[#7779F5]"
              type="submit"
            >
              <Save aria-hidden="true" size={14} />
              حفظ الإعدادات
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <DashboardShell title="التقارير المجدولة وإعدادات مساحة العمل">
      <ReportsContent />
    </DashboardShell>
  );
}
