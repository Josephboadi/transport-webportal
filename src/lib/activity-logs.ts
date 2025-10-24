import React, { useEffect, useState } from "react";

// Activity logs and session management types and interfaces
export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  action: ActivityAction;
  resource: string;
  resourceId?: string;
  details: Record<string, unknown>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  sessionId: string;
  success: boolean;
  errorMessage?: string;
  severity: "low" | "medium" | "high" | "critical";
  category: ActivityCategory;
}

export interface UserSession {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  startTime: Date;
  lastActivity: Date;
  endTime?: Date;
  isActive: boolean;
  ipAddress: string;
  userAgent: string;
  location?: {
    country: string;
    city: string;
    latitude: number;
    longitude: number;
  };
  deviceInfo: {
    type: "desktop" | "mobile" | "tablet";
    os: string;
    browser: string;
  };
  loginMethod: "password" | "sso" | "2fa" | "api_key";
  securityFlags: {
    suspiciousActivity: boolean;
    multipleFailedLogins: boolean;
    unusualLocation: boolean;
    newDevice: boolean;
  };
  activities: string[]; // Activity log IDs
}

export interface ActivityAction {
  type: string;
  description: string;
  category: ActivityCategory;
  impact: "none" | "low" | "medium" | "high" | "critical";
  requiresApproval: boolean;
}

export interface ActivityCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  priority: number;
}

export interface ActivityFilter {
  userId?: string;
  action?: string;
  resource?: string;
  category?: string;
  severity?: string;
  success?: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
  ipAddress?: string;
  sessionId?: string;
}

export interface SessionFilter {
  userId?: string;
  isActive?: boolean;
  loginMethod?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  ipAddress?: string;
  hasSuspiciousActivity?: boolean;
}

// Default activity categories
export const DEFAULT_ACTIVITY_CATEGORIES: ActivityCategory[] = [
  {
    id: "authentication",
    name: "Authentication",
    description: "Login, logout, and authentication events",
    icon: "🔐",
    color: "#3b82f6",
    priority: 1,
  },
  {
    id: "user_management",
    name: "User Management",
    description: "User creation, updates, and role changes",
    icon: "👥",
    color: "#10b981",
    priority: 2,
  },
  {
    id: "data_modification",
    name: "Data Modification",
    description: "Create, update, and delete operations",
    icon: "✏️",
    color: "#f59e0b",
    priority: 3,
  },
  {
    id: "system_administration",
    name: "System Administration",
    description: "System configuration and administrative tasks",
    icon: "⚙️",
    color: "#8b5cf6",
    priority: 4,
  },
  {
    id: "security",
    name: "Security",
    description: "Security-related events and violations",
    icon: "🛡️",
    color: "#ef4444",
    priority: 5,
  },
  {
    id: "api_access",
    name: "API Access",
    description: "API calls and programmatic access",
    icon: "🔌",
    color: "#06b6d4",
    priority: 6,
  },
  {
    id: "data_export",
    name: "Data Export",
    description: "Data export and download operations",
    icon: "📤",
    color: "#84cc16",
    priority: 7,
  },
  {
    id: "payment_processing",
    name: "Payment Processing",
    description: "Payment transactions and financial operations",
    icon: "💳",
    color: "#f97316",
    priority: 8,
  },
];

// Default activity actions
export const DEFAULT_ACTIVITY_ACTIONS: ActivityAction[] = [
  // Authentication
  {
    type: "login",
    description: "User logged in",
    category: DEFAULT_ACTIVITY_CATEGORIES[0],
    impact: "low",
    requiresApproval: false,
  },
  {
    type: "logout",
    description: "User logged out",
    category: DEFAULT_ACTIVITY_CATEGORIES[0],
    impact: "low",
    requiresApproval: false,
  },
  {
    type: "login_failed",
    description: "Failed login attempt",
    category: DEFAULT_ACTIVITY_CATEGORIES[0],
    impact: "medium",
    requiresApproval: false,
  },
  {
    type: "password_changed",
    description: "Password changed",
    category: DEFAULT_ACTIVITY_CATEGORIES[0],
    impact: "medium",
    requiresApproval: false,
  },
  {
    type: "2fa_enabled",
    description: "Two-factor authentication enabled",
    category: DEFAULT_ACTIVITY_CATEGORIES[0],
    impact: "medium",
    requiresApproval: false,
  },
  {
    type: "2fa_disabled",
    description: "Two-factor authentication disabled",
    category: DEFAULT_ACTIVITY_CATEGORIES[0],
    impact: "high",
    requiresApproval: true,
  },

  // User Management
  {
    type: "user_created",
    description: "User account created",
    category: DEFAULT_ACTIVITY_CATEGORIES[1],
    impact: "medium",
    requiresApproval: false,
  },
  {
    type: "user_updated",
    description: "User account updated",
    category: DEFAULT_ACTIVITY_CATEGORIES[1],
    impact: "low",
    requiresApproval: false,
  },
  {
    type: "user_deleted",
    description: "User account deleted",
    category: DEFAULT_ACTIVITY_CATEGORIES[1],
    impact: "high",
    requiresApproval: true,
  },
  {
    type: "role_changed",
    description: "User role changed",
    category: DEFAULT_ACTIVITY_CATEGORIES[1],
    impact: "high",
    requiresApproval: true,
  },
  {
    type: "permissions_modified",
    description: "User permissions modified",
    category: DEFAULT_ACTIVITY_CATEGORIES[1],
    impact: "high",
    requiresApproval: true,
  },

  // Data Modification
  {
    type: "data_created",
    description: "Data record created",
    category: DEFAULT_ACTIVITY_CATEGORIES[2],
    impact: "low",
    requiresApproval: false,
  },
  {
    type: "data_updated",
    description: "Data record updated",
    category: DEFAULT_ACTIVITY_CATEGORIES[2],
    impact: "low",
    requiresApproval: false,
  },
  {
    type: "data_deleted",
    description: "Data record deleted",
    category: DEFAULT_ACTIVITY_CATEGORIES[2],
    impact: "medium",
    requiresApproval: false,
  },
  {
    type: "bulk_import",
    description: "Bulk data import",
    category: DEFAULT_ACTIVITY_CATEGORIES[2],
    impact: "high",
    requiresApproval: false,
  },
  {
    type: "bulk_export",
    description: "Bulk data export",
    category: DEFAULT_ACTIVITY_CATEGORIES[2],
    impact: "medium",
    requiresApproval: false,
  },

  // System Administration
  {
    type: "system_config_updated",
    description: "System configuration updated",
    category: DEFAULT_ACTIVITY_CATEGORIES[3],
    impact: "high",
    requiresApproval: true,
  },
  {
    type: "backup_created",
    description: "System backup created",
    category: DEFAULT_ACTIVITY_CATEGORIES[3],
    impact: "low",
    requiresApproval: false,
  },
  {
    type: "backup_restored",
    description: "System backup restored",
    category: DEFAULT_ACTIVITY_CATEGORIES[3],
    impact: "high",
    requiresApproval: true,
  },
  {
    type: "maintenance_mode",
    description: "Maintenance mode toggled",
    category: DEFAULT_ACTIVITY_CATEGORIES[3],
    impact: "high",
    requiresApproval: true,
  },

  // Security
  {
    type: "suspicious_activity",
    description: "Suspicious activity detected",
    category: DEFAULT_ACTIVITY_CATEGORIES[4],
    impact: "high",
    requiresApproval: false,
  },
  {
    type: "security_violation",
    description: "Security policy violation",
    category: DEFAULT_ACTIVITY_CATEGORIES[4],
    impact: "critical",
    requiresApproval: false,
  },
  {
    type: "access_denied",
    description: "Access denied",
    category: DEFAULT_ACTIVITY_CATEGORIES[4],
    impact: "medium",
    requiresApproval: false,
  },
  {
    type: "brute_force_detected",
    description: "Brute force attack detected",
    category: DEFAULT_ACTIVITY_CATEGORIES[4],
    impact: "critical",
    requiresApproval: false,
  },

  // API Access
  {
    type: "api_call",
    description: "API call made",
    category: DEFAULT_ACTIVITY_CATEGORIES[5],
    impact: "low",
    requiresApproval: false,
  },
  {
    type: "api_key_generated",
    description: "API key generated",
    category: DEFAULT_ACTIVITY_CATEGORIES[5],
    impact: "medium",
    requiresApproval: false,
  },
  {
    type: "api_key_revoked",
    description: "API key revoked",
    category: DEFAULT_ACTIVITY_CATEGORIES[5],
    impact: "medium",
    requiresApproval: false,
  },
  {
    type: "rate_limit_exceeded",
    description: "API rate limit exceeded",
    category: DEFAULT_ACTIVITY_CATEGORIES[5],
    impact: "medium",
    requiresApproval: false,
  },
];

// Activity logs and session management service
export class ActivityLogsService {
  private logs: Map<string, ActivityLog> = new Map();
  private sessions: Map<string, UserSession> = new Map();
  private categories: Map<string, ActivityCategory> = new Map();
  private actions: Map<string, ActivityAction> = new Map();
  private eventListeners: Array<(log: ActivityLog) => void> = [];

  constructor() {
    this.initializeCategories();
    this.initializeActions();
    this.startSessionCleanup();
  }

  private initializeCategories() {
    DEFAULT_ACTIVITY_CATEGORIES.forEach((category) => {
      this.categories.set(category.id, category);
    });
  }

  private initializeActions() {
    DEFAULT_ACTIVITY_ACTIONS.forEach((action) => {
      this.actions.set(action.type, action);
    });
  }

  // Activity logging
  async logActivity(
    activity: Omit<ActivityLog, "id" | "timestamp">
  ): Promise<ActivityLog> {
    const log: ActivityLog = {
      ...activity,
      id: this.generateId(),
      timestamp: new Date(),
    };

    this.logs.set(log.id, log);
    this.saveLogs();

    // Update session activity
    if (log.sessionId) {
      this.updateSessionActivity(log.sessionId, log.id);
    }

    // Notify listeners
    this.eventListeners.forEach((callback) => callback(log));

    // Check for security alerts
    await this.checkSecurityAlerts(log);

    return log;
  }

  async getLogs(
    filter?: ActivityFilter,
    limit: number = 100,
    offset: number = 0
  ): Promise<ActivityLog[]> {
    let logs = Array.from(this.logs.values());

    // Apply filters
    if (filter) {
      if (filter.userId) {
        logs = logs.filter((log) => log.userId === filter.userId);
      }
      if (filter.action) {
        logs = logs.filter((log) => log.action.type === filter.action);
      }
      if (filter.resource) {
        logs = logs.filter((log) => log.resource === filter.resource);
      }
      if (filter.category) {
        logs = logs.filter((log) => log.category.id === filter.category);
      }
      if (filter.severity) {
        logs = logs.filter((log) => log.severity === filter.severity);
      }
      if (filter.success !== undefined) {
        logs = logs.filter((log) => log.success === filter.success);
      }
      if (filter.dateRange) {
        logs = logs.filter(
          (log) =>
            log.timestamp >= filter.dateRange!.start &&
            log.timestamp <= filter.dateRange!.end
        );
      }
      if (filter.ipAddress) {
        logs = logs.filter((log) => log.ipAddress === filter.ipAddress);
      }
      if (filter.sessionId) {
        logs = logs.filter((log) => log.sessionId === filter.sessionId);
      }
    }

    // Sort by timestamp (newest first)
    logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Apply pagination
    return logs.slice(offset, offset + limit);
  }

  async getLog(id: string): Promise<ActivityLog | null> {
    return this.logs.get(id) || null;
  }

  async deleteLog(id: string): Promise<boolean> {
    const success = this.logs.delete(id);
    if (success) {
      this.saveLogs();
    }
    return success;
  }

  async deleteLogs(filter: ActivityFilter): Promise<number> {
    const logsToDelete = await this.getLogs(filter, 10000); // Get all matching logs
    let deletedCount = 0;

    logsToDelete.forEach((log) => {
      if (this.logs.delete(log.id)) {
        deletedCount++;
      }
    });

    if (deletedCount > 0) {
      this.saveLogs();
    }

    return deletedCount;
  }

  // Session management
  async createSession(
    session: Omit<
      UserSession,
      "id" | "startTime" | "lastActivity" | "activities"
    >
  ): Promise<UserSession> {
    const newSession: UserSession = {
      ...session,
      id: this.generateId(),
      startTime: new Date(),
      lastActivity: new Date(),
      activities: [],
    };

    this.sessions.set(newSession.id, newSession);
    this.saveSessions();

    // Log session creation
    await this.logActivity({
      userId: session.userId,
      userName: session.userName,
      userEmail: session.userEmail,
      action: this.actions.get("login")!,
      resource: "session",
      resourceId: newSession.id,
      details: { sessionId: newSession.id, loginMethod: session.loginMethod },
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
      sessionId: newSession.id,
      success: true,
      severity: "low",
      category: this.categories.get("authentication")!,
    });

    return newSession;
  }

  async updateSession(
    sessionId: string,
    updates: Partial<UserSession>
  ): Promise<UserSession | null> {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    const updatedSession: UserSession = {
      ...session,
      ...updates,
      lastActivity: new Date(),
    };

    this.sessions.set(sessionId, updatedSession);
    this.saveSessions();

    return updatedSession;
  }

  async endSession(
    sessionId: string,
    reason?: string
  ): Promise<UserSession | null> {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    const endedSession: UserSession = {
      ...session,
      endTime: new Date(),
      isActive: false,
      lastActivity: new Date(),
    };

    this.sessions.set(sessionId, endedSession);
    this.saveSessions();

    // Log session end
    await this.logActivity({
      userId: session.userId,
      userName: session.userName,
      userEmail: session.userEmail,
      action: this.actions.get("logout")!,
      resource: "session",
      resourceId: sessionId,
      details: { sessionId, reason },
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
      sessionId: sessionId,
      success: true,
      severity: "low",
      category: this.categories.get("authentication")!,
    });

    return endedSession;
  }

  async getSessions(filter?: SessionFilter): Promise<UserSession[]> {
    let sessions = Array.from(this.sessions.values());

    // Apply filters
    if (filter) {
      if (filter.userId) {
        sessions = sessions.filter(
          (session) => session.userId === filter.userId
        );
      }
      if (filter.isActive !== undefined) {
        sessions = sessions.filter(
          (session) => session.isActive === filter.isActive
        );
      }
      if (filter.loginMethod) {
        sessions = sessions.filter(
          (session) => session.loginMethod === filter.loginMethod
        );
      }
      if (filter.dateRange) {
        sessions = sessions.filter(
          (session) =>
            session.startTime >= filter.dateRange!.start &&
            session.startTime <= filter.dateRange!.end
        );
      }
      if (filter.ipAddress) {
        sessions = sessions.filter(
          (session) => session.ipAddress === filter.ipAddress
        );
      }
      if (filter.hasSuspiciousActivity !== undefined) {
        sessions = sessions.filter(
          (session) =>
            session.securityFlags.suspiciousActivity ===
            filter.hasSuspiciousActivity
        );
      }
    }

    // Sort by last activity (most recent first)
    sessions.sort(
      (a, b) => b.lastActivity.getTime() - a.lastActivity.getTime()
    );

    return sessions;
  }

  async getSession(id: string): Promise<UserSession | null> {
    return this.sessions.get(id) || null;
  }

  async terminateSession(
    sessionId: string,
    reason: string = "Administrative termination"
  ): Promise<boolean> {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    await this.endSession(sessionId, reason);
    return true;
  }

  async terminateUserSessions(
    userId: string,
    reason: string = "User sessions terminated"
  ): Promise<number> {
    const userSessions = await this.getSessions({ userId, isActive: true });
    let terminatedCount = 0;

    for (const session of userSessions) {
      if (await this.terminateSession(session.id, reason)) {
        terminatedCount++;
      }
    }

    return terminatedCount;
  }

  // Security monitoring
  private async checkSecurityAlerts(log: ActivityLog): Promise<void> {
    const alerts: string[] = [];

    // Check for failed login attempts
    if (log.action.type === "login_failed") {
      const recentFailures = await this.getRecentFailedLogins(
        log.userEmail,
        15
      ); // Last 15 minutes
      if (recentFailures.length >= 5) {
        alerts.push("Multiple failed login attempts detected");
      }
    }

    // Check for unusual IP addresses
    const userSessions = await this.getSessions({ userId: log.userId });
    const knownIPs = new Set(userSessions.map((s) => s.ipAddress));
    if (!knownIPs.has(log.ipAddress) && log.action.type === "login") {
      alerts.push("Login from unusual IP address");
    }

    // Check for suspicious activities
    if (log.severity === "high" || log.severity === "critical") {
      alerts.push("High severity activity detected");
    }

    // Create security alerts if any
    if (alerts.length > 0) {
      await this.createSecurityAlert(log, alerts);
    }
  }

  private async getRecentFailedLogins(
    email: string,
    minutes: number
  ): Promise<ActivityLog[]> {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000);
    return Array.from(this.logs.values()).filter(
      (log) =>
        log.userEmail === email &&
        log.action.type === "login_failed" &&
        log.timestamp >= cutoff
    );
  }

  private async createSecurityAlert(
    log: ActivityLog,
    alerts: string[]
  ): Promise<void> {
    // This would integrate with your notification system
    console.warn("Security Alert:", { log, alerts });

    // Update session security flags
    if (log.sessionId) {
      const session = this.sessions.get(log.sessionId);
      if (session) {
        session.securityFlags.suspiciousActivity = true;
        this.sessions.set(log.sessionId, session);
      }
    }
  }

  private updateSessionActivity(sessionId: string, logId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastActivity = new Date();
      session.activities.push(logId);
      this.sessions.set(sessionId, session);
    }
  }

  // Analytics and reporting
  async getActivityStats(
    filter?: ActivityFilter
  ): Promise<Record<string, number | Record<string, number>>> {
    const logs = await this.getLogs(filter, 10000); // Get all matching logs

    return {
      total: logs.length,
      successful: logs.filter((log) => log.success).length,
      failed: logs.filter((log) => !log.success).length,
      byCategory: this.groupBy(logs, "category.id"),
      bySeverity: this.groupBy(logs, "severity"),
      byAction: this.groupBy(logs, "action.type"),
      byUser: this.groupBy(logs, "userId"),
    };
  }

  async getSessionStats(
    filter?: SessionFilter
  ): Promise<Record<string, number | Record<string, number>>> {
    const sessions = await this.getSessions(filter);

    return {
      total: sessions.length,
      active: sessions.filter((s) => s.isActive).length,
      byLoginMethod: this.groupBy(sessions, "loginMethod"),
      byDeviceType: this.groupBy(sessions, "deviceInfo.type"),
      withSuspiciousActivity: sessions.filter(
        (s) => s.securityFlags.suspiciousActivity
      ).length,
      averageDuration: this.calculateAverageSessionDuration(sessions),
    };
  }

  private groupBy<T>(items: T[], key: string): Record<string, number> {
    return items.reduce((groups, item) => {
      const value = this.getNestedProperty(item, key);
      groups[value] = (groups[value] || 0) + 1;
      return groups;
    }, {} as Record<string, number>);
  }

  private getNestedProperty(obj: unknown, path: string): string {
    let current: unknown = obj;
    for (const key of path.split(".")) {
      if (current && typeof current === "object") {
        current = (current as Record<string, unknown>)[key];
      } else {
        return "";
      }
    }
    return String(current || "");
  }

  private calculateAverageSessionDuration(sessions: UserSession[]): number {
    const completedSessions = sessions.filter((s) => s.endTime);
    if (completedSessions.length === 0) return 0;

    const totalDuration = completedSessions.reduce((total, session) => {
      return total + (session.endTime!.getTime() - session.startTime.getTime());
    }, 0);

    return Math.round(totalDuration / completedSessions.length / 1000 / 60); // Minutes
  }

  // Event listeners
  subscribe(callback: (log: ActivityLog) => void): () => void {
    this.eventListeners.push(callback);

    return () => {
      const index = this.eventListeners.indexOf(callback);
      if (index > -1) {
        this.eventListeners.splice(index, 1);
      }
    };
  }

  // Utility methods
  private saveLogs(): void {
    const logs = Array.from(this.logs.values());
    localStorage.setItem("activity-logs", JSON.stringify(logs));
  }

  private saveSessions(): void {
    const sessions = Array.from(this.sessions.values());
    localStorage.setItem("user-sessions", JSON.stringify(sessions));
  }

  private loadLogs(): void {
    const saved = localStorage.getItem("activity-logs");
    if (saved) {
      try {
        const logs = JSON.parse(saved);
        logs.forEach((log: ActivityLog) => {
          log.timestamp = new Date(log.timestamp);
          this.logs.set(log.id, log);
        });
      } catch (error) {
        console.error("Failed to load activity logs:", error);
      }
    }
  }

  private loadSessions(): void {
    const saved = localStorage.getItem("user-sessions");
    if (saved) {
      try {
        const sessions = JSON.parse(saved);
        sessions.forEach((session: UserSession) => {
          session.startTime = new Date(session.startTime);
          session.lastActivity = new Date(session.lastActivity);
          if (session.endTime) {
            session.endTime = new Date(session.endTime);
          }
          this.sessions.set(session.id, session);
        });
      } catch (error) {
        console.error("Failed to load sessions:", error);
      }
    }
  }

  private startSessionCleanup(): void {
    // Clean up inactive sessions every hour
    setInterval(() => {
      this.cleanupInactiveSessions();
    }, 60 * 60 * 1000);
  }

  private async cleanupInactiveSessions(): Promise<void> {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
    const inactiveSessions = Array.from(this.sessions.values()).filter(
      (session) => !session.isActive && session.lastActivity < cutoff
    );

    let cleanedCount = 0;
    for (const session of inactiveSessions) {
      if (this.sessions.delete(session.id)) {
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      this.saveSessions();
      console.log(`Cleaned up ${cleanedCount} inactive sessions`);
    }
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get categories and actions
  getCategories(): ActivityCategory[] {
    return Array.from(this.categories.values());
  }

  getActions(): ActivityAction[] {
    return Array.from(this.actions.values());
  }

  getActionsByCategory(categoryId: string): ActivityAction[] {
    return Array.from(this.actions.values()).filter(
      (action) => action.category.id === categoryId
    );
  }
}

// React hook for activity logs
export function useActivityLogs() {
  const [service] = useState(() => new ActivityLogsService());
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(false);

  const loadLogs = async (filter?: ActivityFilter, limit?: number) => {
    setLoading(true);
    try {
      const logList = await service.getLogs(filter, limit);
      setLogs(logList);
    } catch (error) {
      console.error("Failed to load logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSessions = async (filter?: SessionFilter) => {
    setLoading(true);
    try {
      const sessionList = await service.getSessions(filter);
      setSessions(sessionList);
    } catch (error) {
      console.error("Failed to load sessions:", error);
    } finally {
      setLoading(false);
    }
  };

  const logActivity = async (
    activity: Omit<ActivityLog, "id" | "timestamp">
  ) => {
    const log = await service.logActivity(activity);
    setLogs((prev) => [log, ...prev]);
    return log;
  };

  const terminateSession = async (sessionId: string, reason?: string) => {
    const success = await service.terminateSession(sessionId, reason);
    if (success) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? { ...s, isActive: false, endTime: new Date() }
            : s
        )
      );
    }
    return success;
  };

  const getActivityStats = async (filter?: ActivityFilter) => {
    return service.getActivityStats(filter);
  };

  const getSessionStats = async (filter?: SessionFilter) => {
    return service.getSessionStats(filter);
  };

  useEffect(() => {
    loadLogs();
    loadSessions();

    // Subscribe to new logs
    const unsubscribe = service.subscribe((log) => {
      setLogs((prev) => [log, ...prev]);
    });

    return unsubscribe;
  }, []);

  return {
    logs,
    sessions,
    loading,
    loadLogs,
    loadSessions,
    logActivity,
    terminateSession,
    getActivityStats,
    getSessionStats,
    getCategories: () => service.getCategories(),
    getActions: () => service.getActions(),
    service,
  };
}

// React component for activity logs viewer
export function ActivityLogsViewer({
  filter,
  onLogSelect,
}: {
  filter?: ActivityFilter;
  onLogSelect?: (log: ActivityLog) => void;
}) {
  const { logs, loading, loadLogs } = useActivityLogs();
  const [localFilter, setLocalFilter] = useState<ActivityFilter>(filter || {});

  useEffect(() => {
    loadLogs(localFilter);
  }, [localFilter]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "text-green-600";
      case "medium":
        return "text-yellow-600";
      case "high":
        return "text-orange-600";
      case "critical":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "low":
        return "🟢";
      case "medium":
        return "🟡";
      case "high":
        return "🟠";
      case "critical":
        return "🔴";
      default:
        return "⚪";
    }
  };

  return React.createElement(
    "div",
    {
      className: "space-y-4",
    },
    [
      React.createElement(
        "div",
        {
          key: "header",
          className: "flex justify-between items-center",
        },
        [
          React.createElement(
            "h3",
            { key: "title", className: "text-lg font-medium" },
            "Activity Logs"
          ),
          React.createElement(
            "div",
            { key: "filters", className: "flex space-x-2" },
            [
              React.createElement(
                "select",
                {
                  key: "severity-filter",
                  value: localFilter.severity || "",
                  onChange: (e) =>
                    setLocalFilter((prev) => ({
                      ...prev,
                      severity:
                        (e.target as HTMLSelectElement).value || undefined,
                    })),
                  className:
                    "px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                },
                [
                  React.createElement(
                    "option",
                    { key: "all", value: "" },
                    "All Severities"
                  ),
                  React.createElement(
                    "option",
                    { key: "low", value: "low" },
                    "Low"
                  ),
                  React.createElement(
                    "option",
                    { key: "medium", value: "medium" },
                    "Medium"
                  ),
                  React.createElement(
                    "option",
                    { key: "high", value: "high" },
                    "High"
                  ),
                  React.createElement(
                    "option",
                    { key: "critical", value: "critical" },
                    "Critical"
                  ),
                ]
              ),
              React.createElement(
                "select",
                {
                  key: "success-filter",
                  value:
                    localFilter.success === undefined
                      ? ""
                      : localFilter.success.toString(),
                  onChange: (e) =>
                    setLocalFilter((prev) => ({
                      ...prev,
                      success:
                        (e.target as HTMLSelectElement).value === ""
                          ? undefined
                          : (e.target as HTMLSelectElement).value === "true",
                    })),
                  className:
                    "px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                },
                [
                  React.createElement(
                    "option",
                    { key: "all", value: "" },
                    "All Status"
                  ),
                  React.createElement(
                    "option",
                    { key: "success", value: "true" },
                    "Success"
                  ),
                  React.createElement(
                    "option",
                    { key: "failed", value: "false" },
                    "Failed"
                  ),
                ]
              ),
            ]
          ),
        ]
      ),

      loading
        ? React.createElement(
            "div",
            { key: "loading", className: "text-center py-8" },
            "Loading..."
          )
        : React.createElement(
            "div",
            { key: "logs", className: "space-y-2" },
            logs.slice(0, 50).map((log) =>
              React.createElement(
                "div",
                {
                  key: log.id,
                  className:
                    "border rounded-lg p-4 hover:bg-gray-50 cursor-pointer",
                  onClick: () => onLogSelect?.(log),
                },
                [
                  React.createElement(
                    "div",
                    {
                      key: "header",
                      className: "flex justify-between items-start mb-2",
                    },
                    [
                      React.createElement(
                        "div",
                        { key: "info", className: "flex-1" },
                        [
                          React.createElement(
                            "div",
                            { key: "user", className: "font-medium" },
                            log.userName
                          ),
                          React.createElement(
                            "div",
                            {
                              key: "action",
                              className: "text-sm text-gray-600",
                            },
                            log.action.description
                          ),
                        ]
                      ),
                      React.createElement(
                        "div",
                        {
                          key: "meta",
                          className: "text-right text-sm text-gray-500",
                        },
                        [
                          React.createElement(
                            "div",
                            { key: "time" },
                            log.timestamp.toLocaleString()
                          ),
                          React.createElement(
                            "div",
                            {
                              key: "severity",
                              className: `flex items-center ${getSeverityColor(
                                log.severity
                              )}`,
                            },
                            [getSeverityIcon(log.severity), ` ${log.severity}`]
                          ),
                        ]
                      ),
                    ]
                  ),
                  React.createElement(
                    "div",
                    { key: "details", className: "text-sm text-gray-600" },
                    [
                      React.createElement(
                        "span",
                        { key: "resource" },
                        `Resource: ${log.resource}`
                      ),
                      React.createElement(
                        "span",
                        { key: "separator", className: "mx-2" },
                        "•"
                      ),
                      React.createElement(
                        "span",
                        { key: "ip" },
                        `IP: ${log.ipAddress}`
                      ),
                      log.success
                        ? null
                        : React.createElement(
                            "span",
                            { key: "error", className: "text-red-600 ml-2" },
                            log.errorMessage
                          ),
                    ]
                  ),
                ]
              )
            )
          ),
    ]
  );
}

// React component for session management
export function SessionManager({
  filter,
  onSessionSelect,
}: {
  filter?: SessionFilter;
  onSessionSelect?: (session: UserSession) => void;
}) {
  const { sessions, loading, loadSessions, terminateSession } =
    useActivityLogs();
  const [localFilter, setLocalFilter] = useState<SessionFilter>(filter || {});

  useEffect(() => {
    loadSessions(localFilter);
  }, [localFilter]);

  const handleTerminateSession = async (
    sessionId: string,
    userName: string
  ) => {
    if (
      confirm(`Are you sure you want to terminate the session for ${userName}?`)
    ) {
      await terminateSession(sessionId, "Administrative termination");
    }
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case "desktop":
        return "🖥️";
      case "mobile":
        return "📱";
      case "tablet":
        return "📋";
      default:
        return "💻";
    }
  };

  const getSecurityStatus = (flags: UserSession["securityFlags"]) => {
    if (flags.suspiciousActivity)
      return { color: "text-red-600", text: "Suspicious" };
    if (flags.unusualLocation)
      return { color: "text-yellow-600", text: "Unusual Location" };
    if (flags.newDevice) return { color: "text-blue-600", text: "New Device" };
    return { color: "text-green-600", text: "Normal" };
  };

  return React.createElement(
    "div",
    {
      className: "space-y-4",
    },
    [
      React.createElement(
        "div",
        {
          key: "header",
          className: "flex justify-between items-center",
        },
        [
          React.createElement(
            "h3",
            { key: "title", className: "text-lg font-medium" },
            "Active Sessions"
          ),
          React.createElement(
            "div",
            { key: "filters", className: "flex space-x-2" },
            [
              React.createElement(
                "select",
                {
                  key: "status-filter",
                  value:
                    localFilter.isActive === undefined
                      ? ""
                      : localFilter.isActive.toString(),
                  onChange: (e) =>
                    setLocalFilter((prev) => ({
                      ...prev,
                      isActive:
                        (e.target as HTMLSelectElement).value === ""
                          ? undefined
                          : (e.target as HTMLSelectElement).value === "true",
                    })),
                  className:
                    "px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                },
                [
                  React.createElement(
                    "option",
                    { key: "all", value: "" },
                    "All Sessions"
                  ),
                  React.createElement(
                    "option",
                    { key: "active", value: "true" },
                    "Active"
                  ),
                  React.createElement(
                    "option",
                    { key: "inactive", value: "false" },
                    "Inactive"
                  ),
                ]
              ),
              React.createElement(
                "select",
                {
                  key: "suspicious-filter",
                  value:
                    localFilter.hasSuspiciousActivity === undefined
                      ? ""
                      : localFilter.hasSuspiciousActivity.toString(),
                  onChange: (e) =>
                    setLocalFilter((prev) => ({
                      ...prev,
                      hasSuspiciousActivity:
                        (e.target as HTMLSelectElement).value === ""
                          ? undefined
                          : (e.target as HTMLSelectElement).value === "true",
                    })),
                  className:
                    "px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500",
                },
                [
                  React.createElement(
                    "option",
                    { key: "all", value: "" },
                    "All Security Status"
                  ),
                  React.createElement(
                    "option",
                    { key: "suspicious", value: "true" },
                    "Suspicious Only"
                  ),
                  React.createElement(
                    "option",
                    { key: "normal", value: "false" },
                    "Normal Only"
                  ),
                ]
              ),
            ]
          ),
        ]
      ),

      loading
        ? React.createElement(
            "div",
            { key: "loading", className: "text-center py-8" },
            "Loading..."
          )
        : React.createElement(
            "div",
            { key: "sessions", className: "space-y-2" },
            sessions.slice(0, 50).map((session) => {
              const securityStatus = getSecurityStatus(session.securityFlags);

              return React.createElement(
                "div",
                {
                  key: session.id,
                  className: "border rounded-lg p-4 hover:bg-gray-50",
                },
                [
                  React.createElement(
                    "div",
                    {
                      key: "header",
                      className: "flex justify-between items-start mb-2",
                    },
                    [
                      React.createElement(
                        "div",
                        { key: "info", className: "flex-1" },
                        [
                          React.createElement(
                            "div",
                            { key: "user", className: "font-medium" },
                            session.userName
                          ),
                          React.createElement(
                            "div",
                            {
                              key: "email",
                              className: "text-sm text-gray-600",
                            },
                            session.userEmail
                          ),
                        ]
                      ),
                      React.createElement(
                        "div",
                        { key: "status", className: "text-right" },
                        [
                          React.createElement(
                            "span",
                            {
                              key: "active-status",
                              className: `inline-block px-2 py-1 text-xs rounded ${
                                session.isActive
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-800"
                              }`,
                            },
                            session.isActive ? "Active" : "Inactive"
                          ),
                          React.createElement(
                            "div",
                            {
                              key: "security",
                              className: `text-sm ${securityStatus.color} mt-1`,
                            },
                            securityStatus.text
                          ),
                        ]
                      ),
                    ]
                  ),
                  React.createElement(
                    "div",
                    {
                      key: "details",
                      className:
                        "grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3",
                    },
                    [
                      React.createElement("div", { key: "device" }, [
                        React.createElement(
                          "span",
                          { key: "icon" },
                          getDeviceIcon(session.deviceInfo.type)
                        ),
                        ` ${session.deviceInfo.os} - ${session.deviceInfo.browser}`,
                      ]),
                      React.createElement(
                        "div",
                        { key: "ip" },
                        `IP: ${session.ipAddress}`
                      ),
                      React.createElement(
                        "div",
                        { key: "login" },
                        `Method: ${session.loginMethod}`
                      ),
                      React.createElement("div", { key: "duration" }, [
                        `Duration: ${Math.round(
                          (Date.now() - session.startTime.getTime()) / 1000 / 60
                        )}m`,
                      ]),
                    ]
                  ),
                  session.location
                    ? React.createElement(
                        "div",
                        {
                          key: "location",
                          className: "text-sm text-gray-600 mb-3",
                        },
                        `📍 ${session.location.city}, ${session.location.country}`
                      )
                    : null,
                  React.createElement(
                    "div",
                    { key: "actions", className: "flex justify-end space-x-2" },
                    [
                      React.createElement(
                        "button",
                        {
                          key: "view",
                          onClick: () => onSessionSelect?.(session),
                          className:
                            "px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded hover:bg-blue-200",
                        },
                        "View Details"
                      ),
                      session.isActive
                        ? React.createElement(
                            "button",
                            {
                              key: "terminate",
                              onClick: () =>
                                handleTerminateSession(
                                  session.id,
                                  session.userName
                                ),
                              className:
                                "px-3 py-1 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200",
                            },
                            "Terminate"
                          )
                        : null,
                    ]
                  ),
                ]
              );
            })
          ),
    ]
  );
}
