import { Prisma } from '@prisma/client';
import { prisma } from '../../config/db.js';
import type { CreateCampaignInput, UpdateCampaignInput } from './campaign.schema.js';

function toCampaignResponse<T extends { dailyBudget: Prisma.Decimal }>(campaign: T) {
  return {
    ...campaign,
    dailyBudget: campaign.dailyBudget.toNumber(),
  };
}

export async function listCampaigns(workspaceId: string) {
  const campaigns = await prisma.campaign.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'desc' },
  });
  return campaigns.map(toCampaignResponse);
}

export async function getCampaign(workspaceId: string, id: string) {
  const campaign = await prisma.campaign.findFirst({
    where: { id, workspaceId },
  });
  return campaign ? toCampaignResponse(campaign) : null;
}

export async function createCampaign(input: CreateCampaignInput) {
  const { workspaceId, ...campaign } = input;
  const created = await prisma.campaign.create({
    data: {
      ...campaign,
      workspace: { connect: { id: workspaceId } },
      dailyBudget: new Prisma.Decimal(campaign.dailyBudget),
    },
  });
  return toCampaignResponse(created);
}

export async function updateCampaign(
  workspaceId: string,
  id: string,
  input: UpdateCampaignInput,
) {
  const existing = await prisma.campaign.findFirst({ where: { id, workspaceId } });
  if (!existing) return null;

  const updated = await prisma.campaign.update({
    where: { id },
    data: {
      ...input,
      ...(input.dailyBudget !== undefined
        ? { dailyBudget: new Prisma.Decimal(input.dailyBudget) }
        : {}),
    },
  });
  return toCampaignResponse(updated);
}

export async function deleteCampaign(workspaceId: string, id: string) {
  const existing = await prisma.campaign.findFirst({ where: { id, workspaceId } });
  if (!existing) return false;
  await prisma.campaign.delete({ where: { id } });
  return true;
}

export async function getWorkspaceCampaignSummary(workspaceId: string) {
  return prisma.campaign.findMany({
    where: { workspaceId },
    select: {
      name: true,
      platform: true,
      status: true,
      dailyBudget: true,
      currency: true,
      metrics: {
        orderBy: { recordedAt: 'desc' },
        take: 1,
        select: {
          impressions: true,
          clicks: true,
          spend: true,
          conversions: true,
          revenue: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}
