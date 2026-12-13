import { CampaignPlatform, CampaignStatus } from '@prisma/client';
import { z } from 'zod';

export const createCampaignSchema = z.object({
  workspaceId: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  platform: z.nativeEnum(CampaignPlatform),
  status: z.nativeEnum(CampaignStatus).default(CampaignStatus.DRAFT),
  dailyBudget: z.coerce.number().positive().max(1_000_000_000),
  currency: z.string().trim().length(3).default('EGP'),
  objective: z.string().trim().min(2).max(80).default('CONVERSIONS'),
});

export const updateCampaignSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    platform: z.nativeEnum(CampaignPlatform).optional(),
    status: z.nativeEnum(CampaignStatus).optional(),
    dailyBudget: z.coerce.number().positive().max(1_000_000_000).optional(),
    currency: z.string().trim().length(3).optional(),
    objective: z.string().trim().min(2).max(80).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one campaign field must be provided.',
  });

export const workspaceQuerySchema = z.object({
  workspaceId: z.string().min(1),
});

export const campaignIdSchema = z.string().min(1);

export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
