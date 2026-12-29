import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useStore } from '../store/useStore';

export function useWebSocket() {
  const socketRef = useRef<Socket | null>(null);
  const setLivePrice = useStore((s) => s.setLivePrice);
  const setConnected = useStore((s) => s.setConnected);
  const updatePositions = useStore((s) => s.setPositions);
  const setLiveCandle = useStore((s) => s.setLiveCandle);

  const connect = useCallback(() => {
    if (socketRef.current?.connected) return;

    const socketUrl =
      import.meta.env.VITE_WS_URL ||
      (window.location.hostname === 'localhost' && window.location.port === '5173'
        ? 'http://localhost:3000'
        : window.location.origin);

    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 2000,
    });

    socket.on('connect', () => {
      console.log('🔌 WebSocket connected');
      setConnected(true);
    });

    socket.on('live-price', (data) => {
      setLivePrice(data);
    });

    socket.on('live-candle', (data) => {
      setLiveCandle(data);
    });

    socket.on('positions-update', (data) => {
      updatePositions(data);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socketRef.current = socket;
  }, [setLivePrice, setConnected, updatePositions, setLiveCandle]);

  useEffect(() => {
    connect();
    return () => {
      socketRef.current?.disconnect();
    };
  }, [connect]);

  return socketRef.current;
}
