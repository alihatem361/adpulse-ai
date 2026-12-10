import { Prisma } from '@prisma/client';
import { prisma } from '../../config/db.js';
import type { CreateCampaignInput, UpdateCampaignInput } from './campaign.schema.js';

export async function listCampaigns(workspaceId: string) {
  return prisma.campaign.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getCampaign(workspaceId: string, id: string) {
  return prisma.campaign.findFirst({
    where: { id, workspaceId },
  });
}

export async function createCampaign(input: CreateCampaignInput) {
  const { workspaceId, ...campaign } = input;
  return prisma.campaign.create({
    data: {
      ...campaign,
      workspace: { connect: { id: workspaceId } },
      dailyBudget: new Prisma.Decimal(campaign.dailyBudget),
    },
  });
}

export async function updateCampaign(
  workspaceId: string,
  id: string,
  input: UpdateCampaignInput,
) {
  const existing = await prisma.campaign.findFirst({ where: { id, workspaceId } });
  if (!existing) return null;

  return prisma.campaign.update({
    where: { id },
    data: {
      ...input,
      ...(input.dailyBudget !== undefined
        ? { dailyBudget: new Prisma.Decimal(input.dailyBudget) }
        : {}),
    },
  });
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
