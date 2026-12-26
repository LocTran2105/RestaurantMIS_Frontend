import { Client } from '@stomp/stompjs';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { API_BASE_URL } from '../services/api.js';

// Endpoint SockJS của Spring có sẵn cổng WebSocket thuần tại /websocket
const WS_URL = `${(API_BASE_URL || window.location.origin).replace(/^http/, 'ws')}/ws-resto/websocket`;

const StompContext = createContext({ client: null });

/** Một kết nối WebSocket dùng chung cho cả layout, tự kết nối lại sau 5 giây. */
export function StompProvider({ children }) {
  const [client, setClient] = useState(null);

  useEffect(() => {
    const stomp = new Client({ brokerURL: WS_URL, reconnectDelay: 5000 });
    stomp.onConnect = () => setClient(stomp);
    stomp.onWebSocketClose = () => setClient(null);
    stomp.activate();
    return () => {
      stomp.deactivate();
    };
  }, []);

  const value = useMemo(() => ({ client }), [client]);
  return <StompContext value={value}>{children}</StompContext>;
}

export const useStompConnected = () => useContext(StompContext).client !== null;

/** Lắng nghe một topic; bỏ qua khi topic là null. */
export function useTopic(topic, onMessage) {
  const { client } = useContext(StompContext);
  const handler = useRef(onMessage);
  useEffect(() => {
    handler.current = onMessage;
  });

  useEffect(() => {
    if (!client || !topic) return undefined;
    const subscription = client.subscribe(topic, (message) => handler.current(message.body));
    return () => {
      if (client.connected) subscription.unsubscribe();
    };
  }, [client, topic]);
}
