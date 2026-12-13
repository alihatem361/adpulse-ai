import type { RequestHandler } from 'express';
import { prisma } from '../config/db.js';

export const requireWorkspaceAccess: RequestHandler = async (req, res, next) => {
  const authUser = req.authUser;
  if (!authUser) {
    res.status(401).json({ error: { message: 'Authentication is required.', details: [] } });
    return;
  }

  const workspaceId = req.query.workspaceId ?? req.body?.workspaceId;
  if (typeof workspaceId !== 'string' || workspaceId.length === 0) {
    res.status(400).json({
      error: { message: 'A valid workspaceId query parameter or body field is required.', details: [] },
    });
    return;
  }

  try {
    const workspace = await prisma.workspace.findFirst({
      where: { id: workspaceId, ownerId: authUser.id },
      select: { id: true },
    });
    if (!workspace) {
      res.status(403).json({ error: { message: 'You are not authorized for this workspace.', details: [] } });
      return;
    }

    req.workspaceId = workspace.id;
    next();
  } catch (error) {
    next(error);
  }
};
