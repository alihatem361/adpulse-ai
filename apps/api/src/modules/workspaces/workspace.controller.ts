import type { RequestHandler } from 'express';
import { ApiError } from '../../errors/ApiError.js';
import { listUserWorkspaces } from '../auth/auth.service.js';

export const listWorkspaces: RequestHandler = async (req, res, next) => {
  if (!req.authUser) {
    next(new ApiError(401, 'Authentication is required.'));
    return;
  }

  try {
    res.json(await listUserWorkspaces(req.authUser));
  } catch (error) {
    next(error);
  }
};
