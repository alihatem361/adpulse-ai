import { CampaignPlatform, CampaignStatus } from '@prisma/client';
import { prisma } from '../../config/db.js';
import { ApiError } from '../../errors/ApiError.js';

const demoCampaigns = [
  { name: 'حملة الجمعة البيضاء', platform: CampaignPlatform.META, dailyBudget: 2500 },
  { name: 'إعلانات التطبيق - Android', platform: CampaignPlatform.GOOGLE, dailyBudget: 1800 },
  { name: 'فيديو تعريفي - شتاء 2025', platform: CampaignPlatform.TIKTOK, dailyBudget: 1200 },
  { name: 'إعادة الاستهداف - السلة', platform: CampaignPlatform.META, dailyBudget: 950 },
];

export async function provisionDemoWorkspace(ownerId: string) {
  const workspace = await prisma.workspace.upsert({
    where: { slug: 'adpulse-demo' },
    create: {
      id: 'demo-workspace',
      slug: 'adpulse-demo',
      name: 'AdPulse Demo',
      currency: 'EGP',
      ownerId,
    },
    update: {},
  });

  if (workspace.ownerId !== ownerId) {
    throw new ApiError(409, 'Workspace ownership configuration is invalid.');
  }

  for (const [index, campaign] of demoCampaigns.entries()) {
    const savedCampaign = await prisma.campaign.upsert({
      where: {
        workspaceId_name: { workspaceId: workspace.id, name: campaign.name },
      },
      update: {},
      create: {
        workspaceId: workspace.id,
        name: campaign.name,
        platform: campaign.platform,
        status: index === 2 ? CampaignStatus.PAUSED : CampaignStatus.ACTIVE,
        dailyBudget: campaign.dailyBudget,
      },
    });

    await prisma.adMetric.upsert({
      where: { id: `demo-metric-${index + 1}` },
      update: {
        campaignId: savedCampaign.id,
        impressions: 14000 + index * 2500,
        clicks: 430 + index * 90,
        spend: 320 + index * 55,
        conversions: 18 + index * 4,
        revenue: 1450 + index * 310,
        recordedAt: new Date(),
      },
      create: {
        id: `demo-metric-${index + 1}`,
        campaignId: savedCampaign.id,
        impressions: 14000 + index * 2500,
        clicks: 430 + index * 90,
        spend: 320 + index * 55,
        conversions: 18 + index * 4,
        revenue: 1450 + index * 310,
      },
    });
  }

  return workspace;
}
