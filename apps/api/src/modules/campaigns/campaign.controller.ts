import type { RequestHandler } from 'express';
import { campaignIdSchema, workspaceQuerySchema } from './campaign.schema.js';
import * as campaignService from './campaign.service.js';

function getWorkspaceId(value: unknown): string | null {
  const parsed = workspaceQuerySchema.safeParse(value);
  return parsed.success ? parsed.data.workspaceId : null;
}

function getCampaignId(value: unknown): string | null {
  const parsed = campaignIdSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export const listCampaigns: RequestHandler = async (req, res, next) => {
  const workspaceId = getWorkspaceId(req.query);
  if (!workspaceId) {
    res.status(400).json({ error: { message: 'A valid workspaceId query parameter is required.', details: [] } });
    return;
  }

  try {
    res.json(await campaignService.listCampaigns(workspaceId));
  } catch (error) {
    next(error);
  }
};

export const getCampaign: RequestHandler = async (req, res, next) => {
  const workspaceId = getWorkspaceId(req.query);
  const campaignId = getCampaignId(req.params.id);
  if (!workspaceId || !campaignId) {
    res.status(400).json({ error: { message: 'A valid workspaceId query parameter and campaign ID are required.', details: [] } });
    return;
  }

  try {
    const campaign = await campaignService.getCampaign(workspaceId, campaignId);
    if (!campaign) {
      res.status(404).json({ error: { message: 'Campaign not found in this workspace.', details: [] } });
      return;
    }
    res.json(campaign);
  } catch (error) {
    next(error);
  }
};

export const createCampaign: RequestHandler = async (req, res, next) => {
  try {
    const campaign = await campaignService.createCampaign(req.body);
    res.status(201).json(campaign);
  } catch (error) {
    next(error);
  }
};

export const updateCampaign: RequestHandler = async (req, res, next) => {
  const workspaceId = getWorkspaceId(req.query);
  const campaignId = getCampaignId(req.params.id);
  if (!workspaceId || !campaignId) {
    res.status(400).json({ error: { message: 'A valid workspaceId query parameter and campaign ID are required.', details: [] } });
    return;
  }

  try {
    const campaign = await campaignService.updateCampaign(workspaceId, campaignId, req.body);
    if (!campaign) {
      res.status(404).json({ error: { message: 'Campaign not found in this workspace.', details: [] } });
      return;
    }
    res.json(campaign);
  } catch (error) {
    next(error);
  }
};

export const deleteCampaign: RequestHandler = async (req, res, next) => {
  const workspaceId = getWorkspaceId(req.query);
  const campaignId = getCampaignId(req.params.id);
  if (!workspaceId || !campaignId) {
    res.status(400).json({ error: { message: 'A valid workspaceId query parameter and campaign ID are required.', details: [] } });
    return;
  }

  try {
    const deleted = await campaignService.deleteCampaign(workspaceId, campaignId);
    if (!deleted) {
      res.status(404).json({ error: { message: 'Campaign not found in this workspace.', details: [] } });
      return;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};
