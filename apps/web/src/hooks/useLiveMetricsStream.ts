"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { mockAdService } from "@/services/mockAdService";
import { useFilterStore } from "@/stores/useFilterStore";
import type { Campaign, LiveAdEvent } from "@/types/campaign";

export function useLiveMetricsStream() {
  const queryClient = useQueryClient();
  const workspaceId = useFilterStore((state) => state.workspaceId);
  const [stream, setStream] = useState<{
    workspaceId: string;
    events: LiveAdEvent[];
  }>({ workspaceId, events: [] });

  useEffect(() => {
    return mockAdService.subscribeToLiveEvents(workspaceId, (event) => {
      setStream((current) => ({
        workspaceId,
        events: [
          event,
          ...(current.workspaceId === workspaceId ? current.events : []),
        ].slice(0, 8),
      }));
      queryClient.setQueriesData<Campaign[]>(
        { queryKey: ["campaigns", workspaceId] },
        (campaigns) =>
          campaigns?.map((campaign) =>
            campaign.id === event.campaignId
              ? {
                  ...campaign,
                  clicks: campaign.clicks + event.clicks,
                  impressions: campaign.impressions + event.impressions,
                  conversions: campaign.conversions + event.conversions,
                  spend: campaign.spend + event.spend,
                  revenue: campaign.revenue + event.conversions * 185,
                }
              : campaign,
          ),
      );
    });
  }, [queryClient, workspaceId]);

  return {
    events: stream.workspaceId === workspaceId ? stream.events : [],
    isConnected: true,
  };
}
