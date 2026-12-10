import { EventEmitter } from 'node:events';
import { randomUUID } from 'node:crypto';

export type TrafficEvent = {
  id: string;
  workspaceId: string;
  type: 'click' | 'conversion' | 'impression';
  platform: 'META' | 'GOOGLE' | 'TIKTOK';
  campaignName: string;
  amount: number;
  occurredAt: string;
};

const platforms: TrafficEvent['platform'][] = ['META', 'GOOGLE', 'TIKTOK'];
const eventTypes: TrafficEvent['type'][] = ['click', 'conversion', 'impression'];
const campaignNames = ['Winter offers', 'Search campaign', 'App installs'];
export const trafficEvents = new EventEmitter();

let timer: NodeJS.Timeout | undefined;

export function startTrafficSimulator(): void {
  if (timer) return;

  timer = setInterval(() => {
    const event: TrafficEvent = {
      id: randomUUID(),
      workspaceId: 'demo-workspace',
      type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
      platform: platforms[Math.floor(Math.random() * platforms.length)],
      campaignName: campaignNames[Math.floor(Math.random() * campaignNames.length)],
      amount: Number((Math.random() * 145 + 3).toFixed(2)),
      occurredAt: new Date().toISOString(),
    };

    trafficEvents.emit('traffic', event);
  }, 5000);
}

export function stopTrafficSimulator(): void {
  if (!timer) return;
  clearInterval(timer);
  timer = undefined;
}
