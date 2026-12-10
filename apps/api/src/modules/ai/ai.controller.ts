import type { RequestHandler } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';
import { getWorkspaceCampaignSummary } from '../campaigns/campaign.service.js';

const insightsSchema = z.object({
  workspaceId: z.string().min(1),
});

export const generateInsights: RequestHandler = async (req, res, next) => {
  const parsed = insightsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: {
        message: 'A valid workspaceId is required.',
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: { message: 'AI insights are unavailable because GEMINI_API_KEY is not configured.', details: [] },
    });
    return;
  }

  try {
    const campaigns = await getWorkspaceCampaignSummary(parsed.data.workspaceId);
    const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({
      model: 'gemini-2.0-flash',
    });
    const result = await model.generateContent(
      `Write up to three concise, actionable campaign performance insights in Arabic. ` +
        `Use only this campaign data and do not invent metrics: ${JSON.stringify(campaigns)}`,
    );

    res.json({ insights: result.response.text() });
  } catch (error) {
    next(error);
  }
};
