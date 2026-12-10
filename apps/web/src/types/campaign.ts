export type CampaignPlatform = "META" | "GOOGLE" | "TIKTOK";
export type CampaignStatus = "ACTIVE" | "PAUSED" | "COMPLETED";
export type PlatformFilter = "ALL" | CampaignPlatform;

export type Campaign = {
  id: string;
  workspaceId: string;
  name: string;
  platform: CampaignPlatform;
  status: CampaignStatus;
  objective: string;
  dailyBudget: number;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  createdAt: string;
};

export type CreateCampaignInput = {
  name: string;
  platform: CampaignPlatform;
  objective: string;
  dailyBudget: number;
  status: CampaignStatus;
};

export type LiveAdEvent = {
  id: string;
  campaignId: string;
  campaignName: string;
  platform: CampaignPlatform;
  kind: "CLICK" | "CONVERSION" | "IMPRESSION";
  clicks: number;
  impressions: number;
  conversions: number;
  spend: number;
  createdAt: string;
};
