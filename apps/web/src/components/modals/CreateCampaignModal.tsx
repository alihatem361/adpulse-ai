"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, X } from "lucide-react";
import { useCreateCampaignMutation } from "@/hooks/useCampaigns";
import { useFilterStore } from "@/stores/useFilterStore";
import type { CampaignPlatform } from "@/types/campaign";

const platforms: {
  value: CampaignPlatform;
  label: string;
  hint: string;
  mark: string;
}[] = [
  { value: "META", label: "Meta", hint: "Facebook · Instagram", mark: "M" },
  { value: "GOOGLE", label: "Google", hint: "بحث · شبكة العرض", mark: "G" },
  { value: "TIKTOK", label: "TikTok", hint: "فيديو قصير", mark: "T" },
];

export function CreateCampaignModal() {
  const isOpen = useFilterStore((state) => state.isCreateModalOpen);
  const closeModal = useFilterStore((state) => state.closeCreateModal);
  const workspaceId = useFilterStore((state) => state.workspaceId);
  const createCampaign = useCreateCampaignMutation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<CampaignPlatform>("META");
  const [dailyBudget, setDailyBudget] = useState("3500");
  const [objective, setObjective] = useState("CONVERSIONS");
  const [isActive, setIsActive] = useState(true);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [closeModal, isOpen]);

  if (!isOpen) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");
    const budget = Number(dailyBudget.replace(/,/g, ""));

    if (name.trim().length < 3) {
      setValidationError("اكتب اسم الحملة (3 أحرف على الأقل).");
      return;
    }
    if (!Number.isFinite(budget) || budget <= 0) {
      setValidationError("أدخل ميزانية يومية أكبر من صفر.");
      return;
    }

    createCampaign.mutate(
      {
        workspaceId,
        input: {
          name: name.trim(),
          platform,
          dailyBudget: budget,
          objective,
          status: isActive ? "ACTIVE" : "PAUSED",
        },
      },
      {
        onSuccess: () => {
          setName("");
          setDailyBudget("3500");
          closeModal();
        },
        onError: () => {
          setValidationError("تعذر إنشاء الحملة. حاول مرة أخرى.");
        },
      },
    );
  }

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-[#09090B]/75 px-4 py-8 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) closeModal();
      }}
    >
      <div
        aria-labelledby="create-campaign-title"
        aria-modal="true"
        className="my-auto w-full max-w-[600px] rounded-2xl border border-[#27272A] bg-[#121216] p-5 shadow-[0_24px_100px_rgba(0,0,0,0.65)] sm:p-7"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            aria-label="إغلاق النافذة"
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#27272A] bg-[#1A1A22] text-[#A1A1AA] transition hover:text-white"
            onClick={closeModal}
            type="button"
          >
            <X size={17} />
          </button>
          <div>
            <p className="mb-1 text-[10px] font-semibold text-[#8183FF]">
              مساحة العمل · AdPulse AI
            </p>
            <h2
              className="text-lg font-bold text-[#FAFAFA] sm:text-xl"
              id="create-campaign-title"
            >
              إنشاء حملة إعلانية جديدة
            </h2>
          </div>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-2 block text-xs font-semibold text-[#D4D4D8]"
              htmlFor="campaign-name"
            >
              اسم الحملة
            </label>
            <input
              autoComplete="off"
              className="h-12 w-full rounded-xl border border-[#27272A] bg-[#101014] px-4 text-sm text-[#E4E4E7] outline-none transition placeholder:text-[#52525B] focus:border-[#6366F1]"
              id="campaign-name"
              onChange={(event) => setName(event.target.value)}
              placeholder="حملة إطلاق تطبيق المتجر - صيف 2026"
              required
              value={name}
            />
          </div>

          <fieldset>
            <legend className="mb-2 text-xs font-semibold text-[#D4D4D8]">
              المنصة الإعلانية
            </legend>
            <div className="grid grid-cols-3 gap-2.5">
              {platforms.map((item) => {
                const selected = platform === item.value;
                return (
                  <button
                    aria-checked={selected}
                    className={`relative flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 transition ${
                      selected
                        ? "border-[#6366F1] bg-[#1B1B32] text-white ring-1 ring-[#6366F1]/30"
                        : "border-[#27272A] bg-[#101014] text-[#A1A1AA] hover:border-[#52525B]"
                    }`}
                    key={item.value}
                    onClick={() => setPlatform(item.value)}
                    role="radio"
                    type="button"
                  >
                    {selected && (
                      <Check
                        aria-hidden="true"
                        className="absolute start-2 top-2 text-[#A5B4FC]"
                        size={13}
                      />
                    )}
                    <span className="grid size-7 place-items-center rounded-lg bg-[#1A1A22] text-xs font-bold">
                      {item.mark}
                    </span>
                    <span className="text-xs font-semibold">{item.label}</span>
                    <span className="text-[9px] text-[#71717A]">{item.hint}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              className="mb-2 block text-xs font-semibold text-[#D4D4D8]"
              htmlFor="campaign-budget"
            >
              الميزانية اليومية (ج.م)
            </label>
            <div className="flex items-center gap-2">
              <span className="shrink-0 rounded-lg border border-[#27272A] bg-[#1A1A22] px-3 py-2.5 text-[11px] text-[#A1A1AA]">
                ج.م / يوم
              </span>
              <input
                className="h-12 min-w-0 flex-1 rounded-xl border border-[#27272A] bg-[#101014] px-4 text-sm tabular-nums text-[#FAFAFA] outline-none focus:border-[#6366F1]"
                id="campaign-budget"
                min="1"
                onChange={(event) => setDailyBudget(event.target.value)}
                required
                type="number"
                value={dailyBudget}
              />
            </div>
          </div>

          <button
            aria-checked={isActive}
            className="flex w-full items-center justify-between gap-4 rounded-xl border border-[#27272A] bg-[#101014] px-4 py-3 text-start"
            onClick={() => setIsActive((value) => !value)}
            role="switch"
            type="button"
          >
            <span>
              <span className="block text-xs font-semibold text-[#E4E4E7]">
                تفعيل الحملة فور الإنشاء
              </span>
              <span className="mt-1 block text-[10px] text-[#71717A]">
                {isActive ? "سيتم تشغيلها مباشرة (ACTIVE)" : "ستبدأ متوقفة"}
              </span>
            </span>
            <span
              className={`relative h-6 w-11 shrink-0 rounded-full p-0.5 transition ${
                isActive ? "bg-emerald-800" : "bg-zinc-700"
              }`}
            >
              <span
                className={`block size-5 rounded-full bg-white transition-transform ${
                  isActive ? "-translate-x-5" : "translate-x-0"
                }`}
              />
            </span>
          </button>

          <div>
            <label
              className="mb-2 block text-xs font-semibold text-[#D4D4D8]"
              htmlFor="campaign-objective"
            >
              الهدف الإعلاني
            </label>
            <select
              className="h-12 w-full rounded-xl border border-[#27272A] bg-[#101014] px-4 text-sm text-[#E4E4E7] outline-none focus:border-[#6366F1]"
              id="campaign-objective"
              onChange={(event) => setObjective(event.target.value)}
              value={objective}
            >
              <option value="CONVERSIONS">
                زيادة التحويلات والمبيعات (Conversions)
              </option>
              <option value="TRAFFIC">زيادة زيارات الموقع (Traffic)</option>
              <option value="AWARENESS">رفع الوعي بالعلامة التجارية</option>
              <option value="ENGAGEMENT">زيادة التفاعل</option>
            </select>
          </div>

          {(validationError || createCampaign.error) && (
            <p aria-live="polite" className="text-xs text-rose-300" role="alert">
              {validationError || "تعذر إنشاء الحملة. حاول مرة أخرى."}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row">
            <button
              className="h-11 rounded-xl border border-[#27272A] bg-[#1A1A22] px-5 text-sm font-semibold text-[#D4D4D8] transition hover:bg-[#22222B] sm:w-32"
              onClick={closeModal}
              type="button"
            >
              إلغاء
            </button>
            <button
              className="h-11 flex-1 rounded-xl bg-[#6366F1] px-5 text-sm font-bold text-white transition hover:bg-[#7779F5] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={createCampaign.isPending}
              type="submit"
            >
              {createCampaign.isPending ? "جارٍ إنشاء الحملة..." : "إطلاق الحملة الآن"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
