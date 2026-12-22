import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import { ACCESS_TOKEN_KEY, api } from "../services/api";

const SocketContext = createContext(null);

function socketOrigin() {
  const configuredSocketUrl = (import.meta.env.VITE_SOCKET_URL || "").trim();
  const localHosts = ["localhost", "127.0.0.1", "[::1]", "::1"];
  if (configuredSocketUrl) {
    try {
      const configuredHost = new URL(configuredSocketUrl, window.location.origin).hostname;
      // A phone cannot reach the developer's localhost; use the API's address instead.
      if (!localHosts.includes(configuredHost) || localHosts.includes(window.location.hostname)) {
        return configuredSocketUrl.replace(/\/+$/, "");
      }
    } catch {
      // Fall back to the API's address below.
    }
  }

  const baseUrl = api.defaults.baseURL;
  const url = new URL(baseUrl, window.location.origin);
  url.pathname = url.pathname.replace(/\/api\/?$/, "") || "/";
  return url.toString().replace(/\/$/, "");
}

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = window.localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!user?.id || !token) {
      setSocket(null);
      setConnected(false);
      return undefined;
    }

    const connection = io(socketOrigin(), {
      auth: { token },
      reconnection: true,
    });
    const handleConnect = () => setConnected(true);
    const handleDisconnect = () => setConnected(false);
    connection.on("connect", handleConnect);
    connection.on("disconnect", handleDisconnect);
    setSocket(connection);

    return () => {
      connection.off("connect", handleConnect);
      connection.off("disconnect", handleDisconnect);
      connection.disconnect();
    };
  }, [user?.id]);

  const value = useMemo(() => ({ socket, connected }), [socket, connected]);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) throw new Error("useSocket must be used within a SocketProvider");
  return context;
}
