import 'dotenv/config';
import { app } from './app.js';
import { startTrafficSimulator, stopTrafficSimulator } from './workers/trafficSimulator.js';
import { prisma } from './config/db.js';

const port = Number(process.env.PORT ?? 4000);
const server = app.listen(port, () => {
  startTrafficSimulator();
  console.info(`AdPulse API listening on http://localhost:${port}`);
});

function shutdown(signal: string): void {
  console.info(`${signal} received. Shutting down AdPulse API.`);
  stopTrafficSimulator();
  server.close(() => {
    void prisma.$disconnect().finally(() => {
      process.exit(0);
    });
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
