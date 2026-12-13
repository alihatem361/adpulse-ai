import type { RequestHandler } from 'express';

const stateChangingMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const requireTrustedOrigin: RequestHandler = (req, res, next) => {
  if (!stateChangingMethods.has(req.method)) {
    next();
    return;
  }

  const origin = req.get('origin');
  const allowedOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:3000';
  if (origin && origin !== allowedOrigin) {
    res.status(403).json({ error: { message: 'Request origin is not allowed.', details: [] } });
    return;
  }

  next();
};
