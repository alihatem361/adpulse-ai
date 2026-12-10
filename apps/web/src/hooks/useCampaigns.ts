"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { mockAdService } from "@/services/mockAdService";
import type {
  Campaign,
  CampaignStatus,
  CreateCampaignInput,
  PlatformFilter,
} from "@/types/campaign";

export const campaignQueryKey = (
  workspaceId: string,
  platformFilter: PlatformFilter,
) => ["campaigns", workspaceId, platformFilter] as const;

export function useCampaignsQuery(
  workspaceId: string,
  platformFilter: PlatformFilter,
) {
  return useQuery({
    queryKey: campaignQueryKey(workspaceId, platformFilter),
    queryFn: () => mockAdService.getCampaigns(workspaceId, platformFilter),
    enabled: Boolean(workspaceId),
  });
}

type CreateVariables = {
  workspaceId: string;
  input: CreateCampaignInput;
};

type CacheContext = {
  snapshots: [QueryKey, Campaign[] | undefined][];
  optimisticId?: string;
};

function campaignSnapshots(
  queryClient: ReturnType<typeof useQueryClient>,
  workspaceId: string,
) {
  return queryClient.getQueriesData<Campaign[]>({
    queryKey: ["campaigns", workspaceId],
  });
}

function restoreSnapshots(
  queryClient: ReturnType<typeof useQueryClient>,
  snapshots: [QueryKey, Campaign[] | undefined][],
) {
  snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));
}

export function useCreateCampaignMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ workspaceId, input }: CreateVariables) =>
      mockAdService.createCampaign(workspaceId, input),
    onMutate: async ({ workspaceId, input }): Promise<CacheContext> => {
      await queryClient.cancelQueries({ queryKey: ["campaigns", workspaceId] });
      const snapshots = campaignSnapshots(queryClient, workspaceId);
      const optimisticId = `optimistic-${Date.now()}`;
      const optimisticCampaign: Campaign = {
        ...input,
        id: optimisticId,
        workspaceId,
        spend: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        revenue: 0,
        createdAt: new Date().toISOString(),
      };

      snapshots.forEach(([key, campaigns]) => {
        if (!campaigns) return;
        const platformFilter = key[2] as PlatformFilter | undefined;
        if (
          platformFilter === "ALL" ||
          platformFilter === optimisticCampaign.platform
        ) {
          queryClient.setQueryData<Campaign[]>(key, [
            optimisticCampaign,
            ...campaigns,
          ]);
        }
      });

      return { snapshots, optimisticId };
    },
    onSuccess: (campaign, _variables, context) => {
      const snapshots = campaignSnapshots(queryClient, campaign.workspaceId);
      snapshots.forEach(([key, campaigns]) => {
        if (!campaigns) return;
        const platformFilter = key[2] as PlatformFilter | undefined;
        const containsOptimistic = campaigns.some(
          (item) => item.id === context?.optimisticId,
        );
        if (containsOptimistic) {
          queryClient.setQueryData<Campaign[]>(
            key,
            campaigns.map((item) =>
              item.id === context?.optimisticId ? campaign : item,
            ),
          );
        } else if (
          platformFilter === "ALL" ||
          platformFilter === campaign.platform
        ) {
          queryClient.setQueryData<Campaign[]>(key, [campaign, ...campaigns]);
        }
      });
    },
    onError: (_error, variables, context) => {
      if (context) restoreSnapshots(queryClient, context.snapshots);
      void queryClient.invalidateQueries({
        queryKey: ["campaigns", variables.workspaceId],
      });
    },
    onSettled: (_data, _error, variables) =>
      queryClient.invalidateQueries({
        queryKey: ["campaigns", variables.workspaceId],
      }),
  });
}

type ToggleVariables = {
  workspaceId: string;
  campaignId: string;
  status: CampaignStatus;
};

export function useToggleCampaignStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ workspaceId, campaignId, status }: ToggleVariables) =>
      mockAdService.setCampaignStatus(workspaceId, campaignId, status),
    onMutate: async ({ workspaceId, campaignId, status }): Promise<CacheContext> => {
      await queryClient.cancelQueries({ queryKey: ["campaigns", workspaceId] });
      const snapshots = campaignSnapshots(queryClient, workspaceId);
      queryClient.setQueriesData<Campaign[]>(
        { queryKey: ["campaigns", workspaceId] },
        (campaigns) =>
          campaigns?.map((campaign) =>
            campaign.id === campaignId ? { ...campaign, status } : campaign,
          ),
      );
      return { snapshots };
    },
    onError: (_error, _variables, context) => {
      if (context) restoreSnapshots(queryClient, context.snapshots);
    },
    onSettled: (_data, _error, variables) =>
      queryClient.invalidateQueries({
        queryKey: ["campaigns", variables.workspaceId],
      }),
  });
}

type DeleteVariables = { workspaceId: string; campaignId: string };

export function useDeleteCampaignMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ workspaceId, campaignId }: DeleteVariables) =>
      mockAdService.deleteCampaign(workspaceId, campaignId),
    onMutate: async ({ workspaceId, campaignId }): Promise<CacheContext> => {
      await queryClient.cancelQueries({ queryKey: ["campaigns", workspaceId] });
      const snapshots = campaignSnapshots(queryClient, workspaceId);
      queryClient.setQueriesData<Campaign[]>(
        { queryKey: ["campaigns", workspaceId] },
        (campaigns) => campaigns?.filter((campaign) => campaign.id !== campaignId),
      );
      return { snapshots };
    },
    onError: (_error, _variables, context) => {
      if (context) restoreSnapshots(queryClient, context.snapshots);
    },
    onSettled: (_data, _error, variables) =>
      queryClient.invalidateQueries({
        queryKey: ["campaigns", variables.workspaceId],
      }),
  });
}
