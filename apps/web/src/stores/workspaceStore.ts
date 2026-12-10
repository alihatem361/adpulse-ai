import { create } from "zustand";

type WorkspaceState = {
  workspaceId: string | null;
  workspaceName: string;
  setWorkspace: (workspaceId: string, workspaceName: string) => void;
};

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  workspaceId: null,
  workspaceName: "شركة النور للتجارة الإلكترونية",
  setWorkspace: (workspaceId, workspaceName) => set({ workspaceId, workspaceName }),
}));
