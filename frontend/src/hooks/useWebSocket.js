import { useEffect, useRef, useState } from 'react';

const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:5000';

export function useWebSocket({ onUpdate, symbols = [] }) {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const reconnectTimer = useRef(null);

  const connect = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      // Tüm hisseler için güncelleme iste
      ws.send(JSON.stringify({
        action: 'subscribe',
        symbols: symbols.length ? symbols : [], // boş = top 30
      }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'update' && Array.isArray(msg.data)) {
          onUpdate(msg.data);
        }
      } catch (e) {
        console.error('WS mesaj parse hatası:', e);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      // 5 saniye sonra yeniden bağlan
      reconnectTimer.current = setTimeout(connect, 5000);
    };

    ws.onerror = (err) => {
      console.warn('WebSocket hatası:', err);
      ws.close();
    };
  };

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, []);

  return { connected };
}
