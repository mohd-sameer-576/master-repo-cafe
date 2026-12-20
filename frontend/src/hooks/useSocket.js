import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '/';

export function useSocket(events = {}, { joinKds = false, orderId = null } = {}) {
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    if (joinKds) {
      socket.emit('join:kds');
    }
    if (orderId) {
      socket.emit('join:order', orderId);
    }

    Object.entries(events).forEach(([eventName, handler]) => {
      if (typeof handler === 'function') {
        socket.on(eventName, handler);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [joinKds, orderId]);

  return socketRef;
}
