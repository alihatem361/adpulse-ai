import { Router } from 'express';
import { listWorkspaces } from './workspace.controller.js';

export const workspaceRoutes = Router();

workspaceRoutes.get('/', listWorkspaces);
