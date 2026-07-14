import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import { useAuth } from "./AuthContext";

const WebSocketContext = createContext(null);
const WS_URL = process.env.REACT_APP_WS_URL;

export const WebSocketProvider = ({ children }) => {
  const { isAuthenticated, verified } = useAuth();
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !verified) {
      clientRef.current?.deactivate();
      clientRef.current = null;
      setConnected(false);
      return;
    }
    const client = new Client({
      brokerURL: WS_URL,
      reconnectDelay: 5000,
      onConnect: () => setConnected(true),
      onWebSocketClose: () => setConnected(false),
      onStompError: (frame) => console.error("STOMP error", frame.headers, frame.body),
    });
    client.activate();
    clientRef.current = client;
    return () => {
      client.deactivate();
      clientRef.current = null;
      setConnected(false);
    };
  }, [isAuthenticated, verified]);

  const subscribeToTransaction = useCallback((transactionId, callback) => {
    const client = clientRef.current;
    if (!client || !client.connected) return () => {};
    const sub = client.subscribe(`/user/queue/transaction/${transactionId}`, (message) => {
      try {
        callback(JSON.parse(message.body));
      } catch (e) {
        console.error("Bad WS payload", e);
      }
    });
    return () => {
      try { sub.unsubscribe(); } catch { /* already closed */ }
    };
  }, []);

  return (
    <WebSocketContext.Provider value={{ connected, subscribeToTransaction }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useTransactionSocket = () => useContext(WebSocketContext);
