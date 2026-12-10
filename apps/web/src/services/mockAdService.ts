import type {
  Campaign,
  CampaignPlatform,
  CampaignStatus,
  CreateCampaignInput,
  LiveAdEvent,
  PlatformFilter,
} from "@/types/campaign";

type CampaignSeed = Omit<Campaign, "id" | "workspaceId">;

const campaignSeeds: CampaignSeed[] = [
  {
    name: "حملة إطلاق تطبيق المتجر - صيف 2026",
    platform: "META",
    status: "ACTIVE",
    objective: "Conversions",
    dailyBudget: 2500,
    spend: 18400,
    impressions: 326000,
    clicks: 12430,
    conversions: 518,
    revenue: 95680,
    createdAt: "2026-06-12T09:00:00.000Z",
  },
  {
    name: "إعلانات تطبيق التوصيل",
    platform: "GOOGLE",
    status: "ACTIVE",
    objective: "Conversions",
    dailyBudget: 1800,
    spend: 12600,
    impressions: 299600,
    clicks: 8690,
    conversions: 244,
    revenue: 51660,
    createdAt: "2026-06-10T09:00:00.000Z",
  },
  {
    name: "متاجر المنتجات - شتاء 2025",
    platform: "TIKTOK",
    status: "PAUSED",
    objective: "Traffic",
    dailyBudget: 1200,
    spend: 9200,
    impressions: 83800,
    clicks: 5110,
    conversions: 180,
    revenue: 31280,
    createdAt: "2026-05-28T09:00:00.000Z",
  },
  {
    name: "إعادة الاستهداف - السلة",
    platform: "META",
    status: "ACTIVE",
    objective: "Conversions",
    dailyBudget: 950,
    spend: 7850,
    impressions: 128750,
    clicks: 4120,
    conversions: 218,
    revenue: 45530,
    createdAt: "2026-05-24T09:00:00.000Z",
  },
  {
    name: "حملة الوعي بالعلامة التجارية",
    platform: "GOOGLE",
    status: "ACTIVE",
    objective: "Awareness",
    dailyBudget: 2100,
    spend: 14300,
    impressions: 382500,
    clicks: 10320,
    conversions: 296,
    revenue: 55770,
    createdAt: "2026-05-18T09:00:00.000Z",
  },
  {
    name: "عروض نهاية الأسبوع",
    platform: "TIKTOK",
    status: "ACTIVE",
    objective: "Conversions",
    dailyBudget: 1400,
    spend: 6700,
    impressions: 85600,
    clicks: 3940,
    conversions: 164,
    revenue: 31490,
    createdAt: "2026-05-15T09:00:00.000Z",
  },
  {
    name: "مجموعة الصيف - جمهور مشابه",
    platform: "META",
    status: "ACTIVE",
    objective: "Conversions",
    dailyBudget: 1650,
    spend: 11200,
    impressions: 194000,
    clicks: 6210,
    conversions: 304,
    revenue: 52640,
    createdAt: "2026-05-12T09:00:00.000Z",
  },
  {
    name: "بحث المنتجات الأكثر مبيعاً",
    platform: "GOOGLE",
    status: "ACTIVE",
    objective: "Traffic",
    dailyBudget: 1300,
    spend: 9100,
    impressions: 217000,
    clicks: 7520,
    conversions: 199,
    revenue: 36400,
    createdAt: "2026-05-08T09:00:00.000Z",
  },
  {
    name: "فيديوهات تجربة العملاء",
    platform: "TIKTOK",
    status: "PAUSED",
    objective: "Awareness",
    dailyBudget: 1000,
    spend: 6200,
    impressions: 102000,
    clicks: 4680,
    conversions: 112,
    revenue: 21700,
    createdAt: "2026-05-04T09:00:00.000Z",
  },
  {
    name: "خصم أول طلب",
    platform: "META",
    status: "ACTIVE",
    objective: "Conversions",
    dailyBudget: 1750,
    spend: 13800,
    impressions: 245000,
    clicks: 9340,
    conversions: 390,
    revenue: 71760,
    createdAt: "2026-04-30T09:00:00.000Z",
  },
  {
    name: "حملة رمضان للبحث",
    platform: "GOOGLE",
    status: "COMPLETED",
    objective: "Conversions",
    dailyBudget: 2200,
    spend: 16700,
    impressions: 311000,
    clicks: 11800,
    conversions: 426,
    revenue: 68470,
    createdAt: "2026-04-24T09:00:00.000Z",
  },
  {
    name: "تفاعل قصص إنستغرام",
    platform: "META",
    status: "ACTIVE",
    objective: "Engagement",
    dailyBudget: 850,
    spend: 5400,
    impressions: 116000,
    clicks: 3850,
    conversions: 126,
    revenue: 19440,
    createdAt: "2026-04-20T09:00:00.000Z",
  },
  {
    name: "تثبيت تطبيق الهاتف",
    platform: "TIKTOK",
    status: "ACTIVE",
    objective: "App installs",
    dailyBudget: 1250,
    spend: 8900,
    impressions: 169000,
    clicks: 7720,
    conversions: 348,
    revenue: 40940,
    createdAt: "2026-04-16T09:00:00.000Z",
  },
  {
    name: "إعادة استهداف زوار الموقع",
    platform: "GOOGLE",
    status: "PAUSED",
    objective: "Conversions",
    dailyBudget: 1100,
    spend: 7300,
    impressions: 141000,
    clicks: 4960,
    conversions: 190,
    revenue: 29930,
    createdAt: "2026-04-11T09:00:00.000Z",
  },
  {
    name: "مجموعة منتجات العناية",
    platform: "META",
    status: "ACTIVE",
    objective: "Conversions",
    dailyBudget: 1450,
    spend: 9800,
    impressions: 207000,
    clicks: 6810,
    conversions: 283,
    revenue: 46060,
    createdAt: "2026-04-06T09:00:00.000Z",
  },
  {
    name: "ترويج المتجر الجديد",
    platform: "GOOGLE",
    status: "ACTIVE",
    objective: "Traffic",
    dailyBudget: 1600,
    spend: 10500,
    impressions: 273000,
    clicks: 9010,
    conversions: 208,
    revenue: 38850,
    createdAt: "2026-04-01T09:00:00.000Z",
  },
];

const campaignsByWorkspace = new Map<string, Campaign[]>();
const delay = (duration = 180) =>
  new Promise<void>((resolve) => setTimeout(resolve, duration));

function getWorkspaceCampaigns(workspaceId: string) {
  let campaigns = campaignsByWorkspace.get(workspaceId);
  if (!campaigns) {
    campaigns = campaignSeeds.map((seed, index) => ({
      ...seed,
      id: `${workspaceId}-campaign-${index + 1}`,
      workspaceId,
    }));
    campaignsByWorkspace.set(workspaceId, campaigns);
  }
  return campaigns;
}

function copyCampaign(campaign: Campaign): Campaign {
  return { ...campaign };
}

export const mockAdService = {
  async getCampaigns(
    workspaceId: string,
    platform: PlatformFilter = "ALL",
  ): Promise<Campaign[]> {
    await delay();
    return getWorkspaceCampaigns(workspaceId)
      .filter((campaign) => platform === "ALL" || campaign.platform === platform)
      .map(copyCampaign);
  },

  async createCampaign(
    workspaceId: string,
    input: CreateCampaignInput,
  ): Promise<Campaign> {
    await delay();
    const campaign: Campaign = {
      ...input,
      id: `${workspaceId}-campaign-${Date.now()}`,
      workspaceId,
      spend: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      revenue: 0,
      createdAt: new Date().toISOString(),
    };
    getWorkspaceCampaigns(workspaceId).unshift(campaign);
    return copyCampaign(campaign);
  },

  async setCampaignStatus(
    workspaceId: string,
    campaignId: string,
    status: CampaignStatus,
  ): Promise<Campaign> {
    await delay(120);
    const campaign = getWorkspaceCampaigns(workspaceId).find(
      (item) => item.id === campaignId,
    );
    if (!campaign) {
      throw new Error("لم يتم العثور على الحملة المطلوبة.");
    }
    campaign.status = status;
    return copyCampaign(campaign);
  },

  async deleteCampaign(workspaceId: string, campaignId: string): Promise<void> {
    await delay(120);
    const campaigns = getWorkspaceCampaigns(workspaceId);
    const index = campaigns.findIndex((item) => item.id === campaignId);
    if (index === -1) {
      throw new Error("لم يتم العثور على الحملة المطلوبة.");
    }
    campaigns.splice(index, 1);
  },

  subscribeToLiveEvents(
    workspaceId: string,
    onEvent: (event: LiveAdEvent) => void,
    intervalMs = 5000,
  ) {
    let eventNumber = 0;
    const intervalId = setInterval(() => {
      const activeCampaigns = getWorkspaceCampaigns(workspaceId).filter(
        (campaign) => campaign.status === "ACTIVE",
      );
      if (activeCampaigns.length === 0) return;

      const campaign = activeCampaigns[eventNumber % activeCampaigns.length];
      const clicks = 2 + (eventNumber % 5);
      const impressions = 48 + ((eventNumber * 13) % 70);
      const conversions = eventNumber % 4 === 0 ? 1 : 0;
      const spend = Number((8 + ((eventNumber * 7) % 19) + Math.random() * 4).toFixed(2));
      const kind = conversions > 0 ? "CONVERSION" : eventNumber % 2 ? "CLICK" : "IMPRESSION";
      const event: LiveAdEvent = {
        id: `${workspaceId}-event-${Date.now()}-${eventNumber}`,
        campaignId: campaign.id,
        campaignName: campaign.name,
        platform: campaign.platform,
        kind,
        clicks,
        impressions,
        conversions,
        spend,
        createdAt: new Date().toISOString(),
      };

      campaign.clicks += clicks;
      campaign.impressions += impressions;
      campaign.conversions += conversions;
      campaign.spend += spend;
      campaign.revenue += conversions * 185;
      eventNumber += 1;
      onEvent(event);
    }, intervalMs);

    return () => clearInterval(intervalId);
  },
};

export function campaignPlatformLabel(platform: CampaignPlatform) {
  const labels: Record<CampaignPlatform, string> = {
    META: "Meta",
    GOOGLE: "Google",
    TIKTOK: "TikTok",
  };
  return labels[platform];
}

export function campaignStatusLabel(status: CampaignStatus) {
  const labels: Record<CampaignStatus, string> = {
    ACTIVE: "نشطة",
    PAUSED: "متوقفة",
    COMPLETED: "مكتملة",
  };
  return labels[status];
}
