import { Server } from 'socket.io';
import { env } from '../config/env.js';

let ioInstance = null;

export function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.allowedOrigins,
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    const businessId = socket.handshake.query?.businessId || 'default-business';
    socket.join(`business:${businessId}`);

    socket.on('join:kds', (bId = businessId) => {
      socket.join(`kds:${bId}`);
    });

    socket.on('join:order', (orderId) => {
      if (orderId) socket.join(`order:${orderId}`);
    });
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitBusinessEvent(businessId = 'default-business', event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`business:${businessId}`).emit(event, payload);
}

export function emitOrderUpdate(businessId = 'default-business', order) {
  if (!ioInstance || !order) return;
  ioInstance.to(`business:${businessId}`).emit('order:updated', order);
  ioInstance.to(`kds:${businessId}`).emit('kds:order', order);
  ioInstance.to(`order:${order._id}`).emit('order:status', {
    orderId: order._id,
    orderNumber: order.orderNumber,
    status: order.status,
    updatedAt: order.updatedAt,
  });
}
