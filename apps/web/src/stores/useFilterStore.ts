import { create } from "zustand";
import type { CampaignPlatform, PlatformFilter } from "@/types/campaign";

export type DateRange = "7d" | "30d" | "90d";

export const workspaces = [
  { id: "workspace-noor", name: "شركة النور للتجارة الإلكترونية" },
  { id: "workspace-fashion", name: "متجر أزياء العصر" },
  { id: "workspace-delivery", name: "تطبيق توصيل سريع" },
] as const;

type FilterState = {
  workspaceId: string;
  workspaceName: string;
  dateRange: DateRange;
  platformFilter: PlatformFilter;
  isCreateModalOpen: boolean;
  setWorkspace: (workspaceId: string) => void;
  setWorkspaceName: (workspaceName: string) => void;
  setDateRange: (dateRange: DateRange) => void;
  setPlatformFilter: (platformFilter: PlatformFilter) => void;
  openCreateModal: () => void;
  closeCreateModal: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  workspaceId: workspaces[0].id,
  workspaceName: workspaces[0].name,
  dateRange: "30d",
  platformFilter: "ALL",
  isCreateModalOpen: false,
  setWorkspace: (workspaceId) => {
    const workspace = workspaces.find((item) => item.id === workspaceId);
    if (workspace) {
      set({ workspaceId: workspace.id, workspaceName: workspace.name });
    }
  },
  setWorkspaceName: (workspaceName) => set({ workspaceName }),
  setDateRange: (dateRange) => set({ dateRange }),
  setPlatformFilter: (platformFilter) => set({ platformFilter }),
  openCreateModal: () => set({ isCreateModalOpen: true }),
  closeCreateModal: () => set({ isCreateModalOpen: false }),
}));

export const platformOptions: { value: PlatformFilter; label: string }[] = [
  { value: "ALL", label: "جميع المنصات" },
  { value: "META", label: "Meta" },
  { value: "GOOGLE", label: "Google" },
  { value: "TIKTOK", label: "TikTok" },
];

export function isCampaignPlatform(
  value: PlatformFilter,
): value is CampaignPlatform {
  return value !== "ALL";
}
