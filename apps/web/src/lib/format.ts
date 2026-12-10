import type { CampaignPlatform, CampaignStatus } from "@/types/campaign";

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

export function formatCurrency(value: number) {
  return `${formatNumber(value)} ج.م`;
}

export function formatPercent(value: number) {
  return `${value.toFixed(2)}%`;
}

export function getPlatformClasses(platform: CampaignPlatform) {
  const classes: Record<CampaignPlatform, string> = {
    META: "border-sky-900/60 bg-sky-950/60 text-sky-300",
    GOOGLE: "border-amber-900/60 bg-amber-950/50 text-amber-300",
    TIKTOK: "border-pink-900/60 bg-pink-950/50 text-pink-300",
  };
  return classes[platform];
}

export function getStatusClasses(status: CampaignStatus) {
  const classes: Record<CampaignStatus, string> = {
    ACTIVE: "border-emerald-900/70 bg-emerald-950/60 text-emerald-300",
    PAUSED: "border-amber-900/70 bg-amber-950/50 text-amber-300",
    COMPLETED: "border-zinc-700 bg-zinc-800/70 text-zinc-300",
  };
  return classes[status];
}

export function getPlatformLabel(platform: CampaignPlatform) {
  const labels: Record<CampaignPlatform, string> = {
    META: "Meta",
    GOOGLE: "Google",
    TIKTOK: "TikTok",
  };
  return labels[platform];
}

export function getStatusLabel(status: CampaignStatus) {
  const labels: Record<CampaignStatus, string> = {
    ACTIVE: "نشطة",
    PAUSED: "متوقفة",
    COMPLETED: "مكتملة",
  };
  return labels[status];
}
