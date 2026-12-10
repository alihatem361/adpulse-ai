import { PrismaClient, CampaignPlatform, CampaignStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const workspace = await prisma.workspace.upsert({
    where: { slug: 'al-noor-commerce' },
    update: {},
    create: {
      name: 'شركة النور للتجارة الإلكترونية',
      slug: 'al-noor-commerce',
    },
  });

  const campaigns = [
    {
      name: 'حملة الجمعة البيضاء',
      platform: CampaignPlatform.META,
      dailyBudget: 2500,
    },
    {
      name: 'إعلانات التطبيق - Android',
      platform: CampaignPlatform.GOOGLE,
      dailyBudget: 1800,
    },
    {
      name: 'فيديو تعريفي - شتاء 2025',
      platform: CampaignPlatform.TIKTOK,
      dailyBudget: 1200,
    },
    {
      name: 'إعادة الاستهداف - السلة',
      platform: CampaignPlatform.META,
      dailyBudget: 950,
    },
  ];

  for (const [index, campaign] of campaigns.entries()) {
    const savedCampaign = await prisma.campaign.upsert({
      where: {
        workspaceId_name: {
          workspaceId: workspace.id,
          name: campaign.name,
        },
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

  console.info(`Seeded workspace "${workspace.name}" with ${campaigns.length} campaigns.`);
}

main()
  .catch((error: unknown) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
