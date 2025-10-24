import {
  BookingStatus,
  PaymentStatus,
  SessionData,
  TripStatus,
} from "@/types/backend";
import { QueryClient } from "@tanstack/react-query";
import React from "react";
import { toast } from "sonner";

// Data types for real-time events
export interface TripUpdateData {
  id: string;
  status: TripStatus;
}

export interface BookingUpdateData {
  id: string;
  status: BookingStatus;
}

export interface PaymentUpdateData {
  id: string;
  status: PaymentStatus;
}

export interface NotificationData {
  message: string;
}

export interface DriverUpdateData {
  id: string;
}

export interface RouteUpdateData {
  id: string;
}

export interface SystemAlertData {
  message: string;
}

// WebSocket message types
export interface WebSocketMessage {
  type: string;
  data: Record<string, unknown>;
  timestamp: number;
  id?: string;
}

// Real-time event types
export type RealTimeEvent =
  | {
      type: "TRIP_UPDATE";
      data: TripUpdateData;
      userId?: string;
      timestamp: number;
    }
  | {
      type: "BOOKING_UPDATE";
      data: BookingUpdateData;
      userId?: string;
      timestamp: number;
    }
  | {
      type: "PAYMENT_UPDATE";
      data: PaymentUpdateData;
      userId?: string;
      timestamp: number;
    }
  | {
      type: "NOTIFICATION";
      data: NotificationData;
      userId?: string;
      timestamp: number;
    }
  | {
      type: "DRIVER_UPDATE";
      data: DriverUpdateData;
      userId?: string;
      timestamp: number;
    }
  | {
      type: "ROUTE_UPDATE";
      data: RouteUpdateData;
      userId?: string;
      timestamp: number;
    }
  | {
      type: "SYSTEM_ALERT";
      data: SystemAlertData;
      userId?: string;
      timestamp: number;
    }
  | {
      type: "connection_state_change";
      data: { state: ConnectionState };
      userId?: string;
      timestamp: number;
    };

// WebSocket connection states
export type ConnectionState =
  | "connecting"
  | "connected"
  | "disconnected"
  | "reconnecting"
  | "error";

// WebSocket configuration
const WS_CONFIG = {
  // WebSocket URL - in production, this should come from environment variables
  url: process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3001",

  // Reconnection settings
  reconnectAttempts: 5,
  reconnectInterval: 1000,
  reconnectMaxInterval: 30000,

  // Heartbeat settings
  heartbeatInterval: 30000,
  heartbeatTimeout: 5000,

  // Message queue settings
  messageQueueSize: 100,
};

// WebSocket manager class
export class WebSocketManager {
  private ws: WebSocket | null = null;
  private queryClient: QueryClient;
  private reconnectCount = 0;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private heartbeatTimeoutTimer: NodeJS.Timeout | null = null;
  private messageQueue: WebSocketMessage[] = [];
  private connectionState: ConnectionState = "disconnected";
  private subscribers: Map<string, Set<(event: RealTimeEvent) => void>> =
    new Map();

  constructor(queryClient: QueryClient) {
    this.queryClient = queryClient;
  }

  // Connect to WebSocket
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.connectionState = "connecting";

        // Get auth token from localStorage or queryClient
        const token = this.getAuthToken();
        const wsUrl = `${WS_CONFIG.url}?token=${token}`;

        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log("WebSocket connected");
          this.connectionState = "connected";
          this.reconnectCount = 0;
          this.startHeartbeat();
          this.processMessageQueue();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onclose = (event) => {
          console.log("WebSocket disconnected:", event.code, event.reason);
          this.connectionState = "disconnected";
          this.stopHeartbeat();
          this.handleReconnect();
        };

        this.ws.onerror = (error) => {
          console.error("WebSocket error:", error);
          this.connectionState = "error";
          reject(error);
        };
      } catch (error) {
        console.error("Failed to connect WebSocket:", error);
        this.connectionState = "error";
        reject(error);
      }
    });
  }

  // Disconnect WebSocket
  disconnect(): void {
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connectionState = "disconnected";
  }

  // Send message
  send(message: WebSocketMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      // Queue message if not connected
      this.queueMessage(message);
    }
  }

  // Subscribe to events
  subscribe(
    eventType: string,
    callback: (event: RealTimeEvent) => void
  ): () => void {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, new Set());
    }

    this.subscribers.get(eventType)!.add(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.subscribers.get(eventType);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.subscribers.delete(eventType);
        }
      }
    };
  }

  // Get connection state
  getConnectionState(): ConnectionState {
    return this.connectionState;
  }

  // Private methods
  private getAuthToken(): string {
    // Try to get token from localStorage first
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("auth_token");
      if (token) return token;
    }

    // Fallback to queryClient cache
    const authData = this.queryClient.getQueryData(["session"]);
    return (authData as SessionData)?.tokens.accessToken || "";
  }

  private handleMessage(data: string): void {
    try {
      const event: RealTimeEvent = JSON.parse(data);
      this.processEvent(event);
    } catch (error) {
      console.error("Failed to parse WebSocket message:", error);
    }
  }

  private processEvent(event: RealTimeEvent): void {
    // Update relevant cache entries
    this.updateCache(event);

    // Notify subscribers
    const callbacks = this.subscribers.get(event.type);
    if (callbacks) {
      callbacks.forEach((callback) => callback(event));
    }

    // Show toast notifications for certain events
    this.showNotification(event);
  }

  private updateCache(event: RealTimeEvent): void {
    switch (event.type) {
      case "TRIP_UPDATE":
        this.queryClient.invalidateQueries({ queryKey: ["trips"] });
        if (event.data.id) {
          this.queryClient.setQueryData(["trips", event.data.id], event.data);
        }
        break;

      case "BOOKING_UPDATE":
        this.queryClient.invalidateQueries({ queryKey: ["bookings"] });
        if (event.data.id) {
          this.queryClient.setQueryData(
            ["bookings", event.data.id],
            event.data
          );
        }
        break;

      case "PAYMENT_UPDATE":
        this.queryClient.invalidateQueries({ queryKey: ["payments"] });
        if (event.data.id) {
          this.queryClient.setQueryData(
            ["payments", event.data.id],
            event.data
          );
        }
        break;

      case "NOTIFICATION":
        this.queryClient.invalidateQueries({ queryKey: ["notifications"] });
        break;

      case "DRIVER_UPDATE":
        this.queryClient.invalidateQueries({ queryKey: ["drivers"] });
        if (event.data.id) {
          this.queryClient.setQueryData(["drivers", event.data.id], event.data);
        }
        break;

      case "ROUTE_UPDATE":
        this.queryClient.invalidateQueries({ queryKey: ["routes"] });
        if (event.data.id) {
          this.queryClient.setQueryData(["routes", event.data.id], event.data);
        }
        break;

      case "SYSTEM_ALERT":
        // System alerts don't update cache but may need special handling
        break;
    }
  }

  private showNotification(event: RealTimeEvent): void {
    switch (event.type) {
      case "TRIP_UPDATE":
        toast.info(
          `Trip ${event.data.id} status updated to ${event.data.status}`
        );
        break;

      case "BOOKING_UPDATE":
        toast.info(
          `Booking ${event.data.id} status updated to ${event.data.status}`
        );
        break;

      case "PAYMENT_UPDATE":
        toast.info(
          `Payment ${event.data.id} status updated to ${event.data.status}`
        );
        break;

      case "NOTIFICATION":
        toast.info(event.data.message);
        break;

      case "DRIVER_UPDATE":
        toast.info(`Driver ${event.data.id} status updated`);
        break;

      case "SYSTEM_ALERT":
        toast.error(`System Alert: ${event.data.message}`);
        break;
    }
  }

  private queueMessage(message: WebSocketMessage): void {
    if (this.messageQueue.length >= WS_CONFIG.messageQueueSize) {
      // Remove oldest message if queue is full
      this.messageQueue.shift();
    }
    this.messageQueue.push(message);
  }

  private processMessageQueue(): void {
    while (
      this.messageQueue.length > 0 &&
      this.ws &&
      this.ws.readyState === WebSocket.OPEN
    ) {
      const message = this.messageQueue.shift();
      if (message) {
        this.send(message);
      }
    }
  }

  private handleReconnect(): void {
    if (this.reconnectCount < WS_CONFIG.reconnectAttempts) {
      this.connectionState = "reconnecting";
      const delay = Math.min(
        WS_CONFIG.reconnectInterval * Math.pow(2, this.reconnectCount),
        WS_CONFIG.reconnectMaxInterval
      );

      setTimeout(() => {
        this.reconnectCount++;
        this.connect().catch(console.error);
      }, delay);
    } else {
      console.error("Max reconnection attempts reached");
      this.connectionState = "error";
    }
  }

  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({
          type: "heartbeat",
          data: { timestamp: Date.now() },
          timestamp: Date.now(),
        });

        // Set timeout for heartbeat response
        this.heartbeatTimeoutTimer = setTimeout(() => {
          console.warn("Heartbeat timeout - closing connection");
          this.ws?.close();
        }, WS_CONFIG.heartbeatTimeout);
      }
    }, WS_CONFIG.heartbeatInterval);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.heartbeatTimeoutTimer) {
      clearTimeout(this.heartbeatTimeoutTimer);
      this.heartbeatTimeoutTimer = null;
    }
  }
}

// React hook for WebSocket
export function useWebSocket(queryClient: QueryClient) {
  const [wsManager] = React.useState(() => new WebSocketManager(queryClient));
  const [connectionState, setConnectionState] =
    React.useState<ConnectionState>("disconnected");

  React.useEffect(() => {
    // Connect on mount
    wsManager.connect().catch(console.error);

    // Update connection state
    const unsubscribe = wsManager.subscribe(
      "connection_state_change",
      (event) => {
        setConnectionState((event.data as { state: ConnectionState }).state);
      }
    );

    return () => {
      unsubscribe();
      wsManager.disconnect();
    };
  }, [wsManager]);

  const subscribe = React.useCallback(
    (eventType: string, callback: (event: RealTimeEvent) => void) => {
      return wsManager.subscribe(eventType, callback);
    },
    [wsManager]
  );

  const send = React.useCallback(
    (message: WebSocketMessage) => {
      wsManager.send(message);
    },
    [wsManager]
  );

  return {
    connectionState,
    subscribe,
    send,
    wsManager,
  };
}

// Real-time data hooks
export function useRealTimeTrips(queryClient: QueryClient) {
  const { subscribe } = useWebSocket(queryClient);

  React.useEffect(() => {
    return subscribe("TRIP_UPDATE", (event) => {
      // Handle trip updates
      console.log("Trip update received:", event);
    });
  }, [subscribe]);
}

export function useRealTimeBookings(queryClient: QueryClient) {
  const { subscribe } = useWebSocket(queryClient);

  React.useEffect(() => {
    return subscribe("BOOKING_UPDATE", (event) => {
      // Handle booking updates
      console.log("Booking update received:", event);
    });
  }, [subscribe]);
}

export function useRealTimeNotifications(queryClient: QueryClient) {
  const { subscribe } = useWebSocket(queryClient);
  const [notifications, setNotifications] = React.useState<NotificationData[]>(
    []
  );

  React.useEffect(() => {
    return subscribe("NOTIFICATION", (event) => {
      const data = event.data as NotificationData;
      setNotifications((prev) => [data, ...prev.slice(0, 49)]); // Keep last 50
    });
  }, [subscribe]);

  return notifications;
}

// WebSocket context and provider moved to separate component file
