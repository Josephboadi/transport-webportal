import React from "react";

// Audit log types
export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: Record<string, unknown>;
  newValues?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
  sessionId?: string;
  metadata?: Record<string, unknown>;
}

// Audit log filters
export interface AuditLogFilters {
  userId?: string;
  action?: string;
  entityType?: string;
  entityId?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  ipAddress?: string;
  sessionId?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// Audit log result
export interface AuditLogResult {
  logs: AuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Audit action types
export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "LOGIN"
  | "LOGOUT"
  | "VIEW"
  | "EXPORT"
  | "IMPORT"
  | "BULK_CREATE"
  | "BULK_UPDATE"
  | "BULK_DELETE"
  | "PASSWORD_CHANGE"
  | "ROLE_CHANGE"
  | "PERMISSION_CHANGE"
  | "SYSTEM_CONFIG_CHANGE";

// Entity types
export type EntityType =
  | "USER"
  | "ROUTE"
  | "TRIP"
  | "BOOKING"
  | "PAYMENT"
  | "DRIVER"
  | "VEHICLE"
  | "NOTIFICATION"
  | "SYSTEM_CONFIG"
  | "ROLE"
  | "PERMISSION";

// Audit log service
export class AuditService {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  // Create audit log entry
  async createLog(
    entry: Omit<AuditLog, "id" | "timestamp">
  ): Promise<AuditLog> {
    try {
      const response = await fetch(`${this.baseUrl}/audit-logs`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...entry,
          timestamp: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create audit log: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      throw new Error(
        `Failed to create audit log: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // Get audit logs with filters
  async getLogs(filters: AuditLogFilters): Promise<AuditLogResult> {
    const params = new URLSearchParams();

    // Add filters to params
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === "dateRange" && typeof value === "object") {
          const dateRange = value as { start: string; end: string };
          params.append("startDate", dateRange.start);
          params.append("endDate", dateRange.end);
        } else {
          params.append(key, String(value));
        }
      }
    });

    try {
      const response = await fetch(`${this.baseUrl}/audit-logs?${params}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get audit logs: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        logs: data.logs || [],
        total: data.total || 0,
        page: data.page || 1,
        limit: data.limit || 10,
        totalPages: Math.ceil((data.total || 0) / (data.limit || 10)),
        hasNext:
          (data.page || 1) < Math.ceil((data.total || 0) / (data.limit || 10)),
        hasPrev: (data.page || 1) > 1,
      };
    } catch (error) {
      throw new Error(
        `Failed to get audit logs: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // Get audit log by ID
  async getLogById(id: string): Promise<AuditLog | null> {
    try {
      const response = await fetch(`${this.baseUrl}/audit-logs/${id}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error(`Failed to get audit log: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      throw new Error(
        `Failed to get audit log: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // Get audit logs for a specific entity
  async getEntityLogs(
    entityType: EntityType,
    entityId: string,
    filters: Omit<AuditLogFilters, "entityType" | "entityId"> = {}
  ): Promise<AuditLogResult> {
    return this.getLogs({
      ...filters,
      entityType,
      entityId,
    });
  }

  // Get audit logs for a specific user
  async getUserLogs(
    userId: string,
    filters: Omit<AuditLogFilters, "userId"> = {}
  ): Promise<AuditLogResult> {
    return this.getLogs({
      ...filters,
      userId,
    });
  }

  // Export audit logs
  async exportLogs(
    filters: AuditLogFilters,
    format: "csv" | "pdf" | "json" = "csv"
  ): Promise<Blob> {
    const params = new URLSearchParams();

    // Add filters to params
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === "dateRange" && typeof value === "object") {
          const dateRange = value as { start: string; end: string };
          params.append("startDate", dateRange.start);
          params.append("endDate", dateRange.end);
        } else {
          params.append(key, String(value));
        }
      }
    });

    params.append("format", format);

    try {
      const response = await fetch(
        `${this.baseUrl}/audit-logs/export?${params}`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to export audit logs: ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      throw new Error(
        `Failed to export audit logs: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // Get audit statistics
  async getStatistics(
    filters: Omit<AuditLogFilters, "page" | "limit"> = {}
  ): Promise<{
    totalLogs: number;
    actionCounts: Record<AuditAction, number>;
    entityTypeCounts: Record<EntityType, number>;
    userActivityCounts: Record<string, number>;
    dailyActivity: Array<{
      date: string;
      count: number;
    }>;
  }> {
    const params = new URLSearchParams();

    // Add filters to params
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === "dateRange" && typeof value === "object") {
          const dateRange = value as { start: string; end: string };
          params.append("startDate", dateRange.start);
          params.append("endDate", dateRange.end);
        } else {
          params.append(key, String(value));
        }
      }
    });

    try {
      const response = await fetch(
        `${this.baseUrl}/audit-logs/statistics?${params}`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to get audit statistics: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      throw new Error(
        `Failed to get audit statistics: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }
}

// Audit log utilities
export const auditUtils = {
  // Get client information
  getClientInfo(): {
    ipAddress?: string;
    userAgent?: string;
  } {
    return {
      userAgent:
        typeof window !== "undefined" ? window.navigator.userAgent : undefined,
      // IP address would need to be determined server-side
    };
  },

  // Get session ID
  getSessionId(): string | undefined {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("sessionId") || undefined;
    }
    return undefined;
  },

  // Generate session ID
  generateSessionId(): string {
    const sessionId = `session_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    if (typeof window !== "undefined") {
      sessionStorage.setItem("sessionId", sessionId);
    }
    return sessionId;
  },

  // Format audit log for display
  formatLog(log: AuditLog): {
    action: string;
    entity: string;
    description: string;
    timestamp: string;
    user: string;
  } {
    return {
      action: log.action.replace("_", " "),
      entity: `${log.entityType} #${log.entityId.slice(-6)}`,
      description: this.generateDescription(log),
      timestamp: new Date(log.timestamp).toLocaleString(),
      user: log.userId.slice(-6),
    };
  },

  // Generate human-readable description
  generateDescription(log: AuditLog): string {
    const { action, entityType, oldValues, newValues } = log;

    switch (action) {
      case "CREATE":
        return `Created new ${entityType.toLowerCase()}`;
      case "UPDATE":
        if (oldValues && newValues) {
          const changes = Object.keys(newValues).filter(
            (key) => oldValues[key] !== newValues[key]
          );
          return `Updated ${entityType.toLowerCase()}: ${changes.join(", ")}`;
        }
        return `Updated ${entityType.toLowerCase()}`;
      case "DELETE":
        return `Deleted ${entityType.toLowerCase()}`;
      case "LOGIN":
        return "User logged in";
      case "LOGOUT":
        return "User logged out";
      case "VIEW":
        return `Viewed ${entityType.toLowerCase()}`;
      case "EXPORT":
        return `Exported ${entityType.toLowerCase()} data`;
      case "IMPORT":
        return `Imported ${entityType.toLowerCase()} data`;
      default:
        return `${action} ${entityType.toLowerCase()}`;
    }
  },

  // Get action color
  getActionColor(action: AuditAction): string {
    switch (action) {
      case "CREATE":
        return "text-green-600";
      case "UPDATE":
        return "text-blue-600";
      case "DELETE":
        return "text-red-600";
      case "LOGIN":
        return "text-green-600";
      case "LOGOUT":
        return "text-gray-600";
      case "VIEW":
        return "text-gray-600";
      case "EXPORT":
        return "text-purple-600";
      case "IMPORT":
        return "text-purple-600";
      default:
        return "text-gray-600";
    }
  },

  // Get action icon
  getActionIcon(action: AuditAction): string {
    switch (action) {
      case "CREATE":
        return "➕";
      case "UPDATE":
        return "✏️";
      case "DELETE":
        return "🗑️";
      case "LOGIN":
        return "🔑";
      case "LOGOUT":
        return "🚪";
      case "VIEW":
        return "👁️";
      case "EXPORT":
        return "📤";
      case "IMPORT":
        return "📥";
      default:
        return "📝";
    }
  },
};

// React hook for audit logging
export function useAudit() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const auditService = new AuditService(
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
    process.env.NEXT_PUBLIC_API_KEY || ""
  );

  // Create audit log
  const createLog = React.useCallback(
    async (
      action: AuditAction,
      entityType: EntityType,
      entityId: string,
      oldValues?: Record<string, unknown>,
      newValues?: Record<string, unknown>,
      metadata?: Record<string, unknown>
    ): Promise<void> => {
      try {
        const clientInfo = auditUtils.getClientInfo();
        const sessionId =
          auditUtils.getSessionId() || auditUtils.generateSessionId();

        await auditService.createLog({
          userId: "current-user", // This would come from auth context
          action,
          entityType,
          entityId,
          oldValues,
          newValues,
          ipAddress: clientInfo.ipAddress,
          userAgent: clientInfo.userAgent,
          sessionId,
          metadata,
        });
      } catch (err) {
        console.error("Failed to create audit log:", err);
        // Don't throw error for audit logging failures
      }
    },
    [auditService]
  );

  // Get logs
  const getLogs = React.useCallback(
    async (filters: AuditLogFilters): Promise<AuditLogResult> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await auditService.getLogs(filters);
        return result;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to get audit logs";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [auditService]
  );

  // Get statistics
  const getStatistics = React.useCallback(
    async (
      filters: Omit<AuditLogFilters, "page" | "limit"> = {}
    ): Promise<{
      totalLogs: number;
      actionCounts: Record<AuditAction, number>;
      entityTypeCounts: Record<EntityType, number>;
      userActivityCounts: Record<string, number>;
      dailyActivity: Array<{
        date: string;
        count: number;
      }>;
    }> => {
      setIsLoading(true);
      setError(null);

      try {
        const stats = await auditService.getStatistics(filters);
        return stats;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to get audit statistics";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [auditService]
  );

  return {
    createLog,
    getLogs,
    getStatistics,
    isLoading,
    error,
    clearError: () => setError(null),
  };
}

// Audit log middleware for API calls
export function createAuditMiddleware(audit: ReturnType<typeof useAudit>) {
  return async (
    action: AuditAction,
    entityType: EntityType,
    entityId: string,
    oldValues?: Record<string, unknown>,
    newValues?: Record<string, unknown>,
    metadata?: Record<string, unknown>
  ) => {
    await audit.createLog(
      action,
      entityType,
      entityId,
      oldValues,
      newValues,
      metadata
    );
  };
}

// Create audit service instance
export function createAuditService(): AuditService {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  const apiKey = process.env.NEXT_PUBLIC_API_KEY || "";

  return new AuditService(baseUrl, apiKey);
}
