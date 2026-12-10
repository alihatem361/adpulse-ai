import { Router } from 'express';
import { validateBody } from '../../middlewares/validate.js';
import {
  createCampaign,
  deleteCampaign,
  getCampaign,
  listCampaigns,
  updateCampaign,
} from './campaign.controller.js';
import { createCampaignSchema, updateCampaignSchema } from './campaign.schema.js';

export const campaignRoutes = Router();

campaignRoutes.get('/', listCampaigns);
campaignRoutes.post('/', validateBody(createCampaignSchema), createCampaign);
campaignRoutes.get('/:id', getCampaign);
campaignRoutes.patch('/:id', validateBody(updateCampaignSchema), updateCampaign);
campaignRoutes.delete('/:id', deleteCampaign);
