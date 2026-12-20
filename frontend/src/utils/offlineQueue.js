import api from '@/services/api';
import { generateUuid } from '@/utils/uuid';

const QUEUE_KEY = 'pos_offline_orders_queue';

export function getOfflineQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineOrder(orderPayload) {
  const queue = getOfflineQueue();
  const entry = {
    ...orderPayload,
    clientOrderUuid: orderPayload.clientOrderUuid || generateUuid(),
    queuedAt: new Date().toISOString(),
  };
  queue.push(entry);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  return entry;
}

export async function syncOfflineOrders() {
  if (!navigator.onLine) return { synced: 0, failed: 0 };
  const queue = getOfflineQueue();
  if (queue.length === 0) return { synced: 0, failed: 0 };

  const remaining = [];
  let synced = 0;

  for (const order of queue) {
    try {
      await api.post('/orders', order);
      synced += 1;
    } catch (err) {
      // Keep in queue only on network/5xx errors; drop 4xx validation errors
      if (!err.response || err.response.status >= 500) {
        remaining.push(order);
      }
    }
  }

  localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
  return { synced, failed: remaining.length };
}
