import React, { useEffect, useState } from "react";

// Role types and permissions
export type UserRole =
  | "ADMIN"
  | "DRIVER"
  | "PASSENGER"
  | "OPERATOR"
  | "MANAGER";

export interface Permission {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: string;
  conditions?: Record<string, unknown>;
}

export interface WidgetProps {
  widget: DashboardWidget;
  userRole: UserRole;
}

export interface Customizations {
  widgetPositions?: Array<{
    id: string;
    position: { x: number; y: number; w: number; h: number };
  }>;
  widgetVisibility?: Array<{ id: string; isVisible: boolean }>;
}

export interface Role {
  id: string;
  name: UserRole;
  displayName: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardWidget {
  id: string;
  type: "chart" | "metric" | "table" | "calendar" | "map" | "custom";
  title: string;
  description?: string;
  component: React.ComponentType<WidgetProps>;
  requiredPermissions?: string[];
  roles?: UserRole[];
  size: "small" | "medium" | "large" | "full";
  position: { x: number; y: number; w: number; h: number };
  config?: Record<string, unknown>;
  isVisible: boolean;
}

export interface DashboardLayout {
  id: string;
  name: string;
  description: string;
  role: UserRole;
  widgets: DashboardWidget[];
  layout: {
    columns: number;
    rowHeight: number;
    margin: [number, number];
    containerPadding: [number, number];
  };
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Default permissions
export const DEFAULT_PERMISSIONS: Permission[] = [
  // User management
  {
    id: "users.read",
    name: "Read Users",
    description: "View user information",
    resource: "users",
    action: "read",
  },
  {
    id: "users.create",
    name: "Create Users",
    description: "Create new users",
    resource: "users",
    action: "create",
  },
  {
    id: "users.update",
    name: "Update Users",
    description: "Update user information",
    resource: "users",
    action: "update",
  },
  {
    id: "users.delete",
    name: "Delete Users",
    description: "Delete users",
    resource: "users",
    action: "delete",
  },

  // Driver management
  {
    id: "drivers.read",
    name: "Read Drivers",
    description: "View driver information",
    resource: "drivers",
    action: "read",
  },
  {
    id: "drivers.create",
    name: "Create Drivers",
    description: "Create new drivers",
    resource: "drivers",
    action: "create",
  },
  {
    id: "drivers.update",
    name: "Update Drivers",
    description: "Update driver information",
    resource: "drivers",
    action: "update",
  },
  {
    id: "drivers.delete",
    name: "Delete Drivers",
    description: "Delete drivers",
    resource: "drivers",
    action: "delete",
  },
  {
    id: "drivers.assign",
    name: "Assign Drivers",
    description: "Assign drivers to vehicles",
    resource: "drivers",
    action: "assign",
  },

  // Vehicle management
  {
    id: "vehicles.read",
    name: "Read Vehicles",
    description: "View vehicle information",
    resource: "vehicles",
    action: "read",
  },
  {
    id: "vehicles.create",
    name: "Create Vehicles",
    description: "Create new vehicles",
    resource: "vehicles",
    action: "create",
  },
  {
    id: "vehicles.update",
    name: "Update Vehicles",
    description: "Update vehicle information",
    resource: "vehicles",
    action: "update",
  },
  {
    id: "vehicles.delete",
    name: "Delete Vehicles",
    description: "Delete vehicles",
    resource: "vehicles",
    action: "delete",
  },
  {
    id: "vehicles.maintain",
    name: "Maintain Vehicles",
    description: "Schedule vehicle maintenance",
    resource: "vehicles",
    action: "maintain",
  },

  // Route management
  {
    id: "routes.read",
    name: "Read Routes",
    description: "View route information",
    resource: "routes",
    action: "read",
  },
  {
    id: "routes.create",
    name: "Create Routes",
    description: "Create new routes",
    resource: "routes",
    action: "create",
  },
  {
    id: "routes.update",
    name: "Update Routes",
    description: "Update route information",
    resource: "routes",
    action: "update",
  },
  {
    id: "routes.delete",
    name: "Delete Routes",
    description: "Delete routes",
    resource: "routes",
    action: "delete",
  },

  // Trip management
  {
    id: "trips.read",
    name: "Read Trips",
    description: "View trip information",
    resource: "trips",
    action: "read",
  },
  {
    id: "trips.create",
    name: "Create Trips",
    description: "Create new trips",
    resource: "trips",
    action: "create",
  },
  {
    id: "trips.update",
    name: "Update Trips",
    description: "Update trip information",
    resource: "trips",
    action: "update",
  },
  {
    id: "trips.delete",
    name: "Delete Trips",
    description: "Delete trips",
    resource: "trips",
    action: "delete",
  },
  {
    id: "trips.manage",
    name: "Manage Trips",
    description: "Manage active trips",
    resource: "trips",
    action: "manage",
  },

  // Booking management
  {
    id: "bookings.read",
    name: "Read Bookings",
    description: "View booking information",
    resource: "bookings",
    action: "read",
  },
  {
    id: "bookings.create",
    name: "Create Bookings",
    description: "Create new bookings",
    resource: "bookings",
    action: "create",
  },
  {
    id: "bookings.update",
    name: "Update Bookings",
    description: "Update booking information",
    resource: "bookings",
    action: "update",
  },
  {
    id: "bookings.cancel",
    name: "Cancel Bookings",
    description: "Cancel bookings",
    resource: "bookings",
    action: "cancel",
  },
  {
    id: "bookings.refund",
    name: "Refund Bookings",
    description: "Process refunds",
    resource: "bookings",
    action: "refund",
  },

  // Payment management
  {
    id: "payments.read",
    name: "Read Payments",
    description: "View payment information",
    resource: "payments",
    action: "read",
  },
  {
    id: "payments.process",
    name: "Process Payments",
    description: "Process payments",
    resource: "payments",
    action: "process",
  },
  {
    id: "payments.refund",
    name: "Refund Payments",
    description: "Process refunds",
    resource: "payments",
    action: "refund",
  },
  {
    id: "payments.reconcile",
    name: "Reconcile Payments",
    description: "Reconcile payment data",
    resource: "payments",
    action: "reconcile",
  },

  // Analytics and reports
  {
    id: "analytics.view",
    name: "View Analytics",
    description: "View analytics dashboard",
    resource: "analytics",
    action: "view",
  },
  {
    id: "analytics.export",
    name: "Export Analytics",
    description: "Export analytics data",
    resource: "analytics",
    action: "export",
  },
  {
    id: "reports.read",
    name: "Read Reports",
    description: "View reports",
    resource: "reports",
    action: "read",
  },
  {
    id: "reports.create",
    name: "Create Reports",
    description: "Generate reports",
    resource: "reports",
    action: "create",
  },
  {
    id: "reports.export",
    name: "Export Reports",
    description: "Export reports",
    resource: "reports",
    action: "export",
  },

  // System administration
  {
    id: "system.config",
    name: "System Configuration",
    description: "Configure system settings",
    resource: "system",
    action: "config",
  },
  {
    id: "system.monitor",
    name: "System Monitoring",
    description: "Monitor system health",
    resource: "system",
    action: "monitor",
  },
  {
    id: "system.backup",
    name: "System Backup",
    description: "Manage system backups",
    resource: "system",
    action: "backup",
  },
  {
    id: "system.audit",
    name: "System Audit",
    description: "View audit logs",
    resource: "system",
    action: "audit",
  },

  // Notifications
  {
    id: "notifications.send",
    name: "Send Notifications",
    description: "Send notifications",
    resource: "notifications",
    action: "send",
  },
  {
    id: "notifications.manage",
    name: "Manage Notifications",
    description: "Manage notification templates",
    resource: "notifications",
    action: "manage",
  },
];

// Default roles
export const DEFAULT_ROLES: Omit<Role, "id" | "createdAt" | "updatedAt">[] = [
  {
    name: "ADMIN",
    displayName: "System Administrator",
    description: "Full system access with all permissions",
    permissions: DEFAULT_PERMISSIONS.map((p) => p.id),
    isSystem: true,
  },
  {
    name: "MANAGER",
    displayName: "Operations Manager",
    description: "Manage day-to-day operations",
    permissions: [
      "users.read",
      "drivers.read",
      "drivers.create",
      "drivers.update",
      "drivers.assign",
      "vehicles.read",
      "vehicles.create",
      "vehicles.update",
      "vehicles.maintain",
      "routes.read",
      "routes.create",
      "routes.update",
      "trips.read",
      "trips.create",
      "trips.update",
      "trips.manage",
      "bookings.read",
      "bookings.update",
      "bookings.cancel",
      "payments.read",
      "payments.refund",
      "payments.reconcile",
      "analytics.view",
      "analytics.export",
      "reports.read",
      "reports.create",
      "reports.export",
      "notifications.send",
      "notifications.manage",
    ],
    isSystem: true,
  },
  {
    name: "OPERATOR",
    displayName: "Transport Operator",
    description: "Handle daily operations and customer service",
    permissions: [
      "drivers.read",
      "drivers.update",
      "drivers.assign",
      "vehicles.read",
      "vehicles.update",
      "routes.read",
      "trips.read",
      "trips.update",
      "trips.manage",
      "bookings.read",
      "bookings.create",
      "bookings.update",
      "bookings.cancel",
      "payments.read",
      "payments.process",
      "analytics.view",
      "notifications.send",
    ],
    isSystem: true,
  },
  {
    name: "DRIVER",
    displayName: "Driver",
    description: "Access driver-specific features",
    permissions: ["trips.read", "vehicles.read", "notifications.send"],
    isSystem: true,
  },
  {
    name: "PASSENGER",
    displayName: "Passenger",
    description: "Access passenger-specific features",
    permissions: [
      "routes.read",
      "trips.read",
      "bookings.read",
      "bookings.create",
      "bookings.update",
      "bookings.cancel",
      "payments.read",
      "payments.process",
    ],
    isSystem: true,
  },
];

// Role-based dashboard service
export class RoleBasedDashboardService {
  private roles: Map<string, Role> = new Map();
  private layouts: Map<string, DashboardLayout> = new Map();
  private permissions: Map<string, Permission> = new Map();

  constructor() {
    this.initializePermissions();
    this.initializeRoles();
    this.initializeDefaultLayouts();
  }

  private initializePermissions() {
    DEFAULT_PERMISSIONS.forEach((permission) => {
      this.permissions.set(permission.id, permission);
    });
  }

  private initializeRoles() {
    DEFAULT_ROLES.forEach((roleData, index) => {
      const role: Role = {
        ...roleData,
        id: `role_${index + 1}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.roles.set(role.id, role);
    });
  }

  private initializeDefaultLayouts() {
    // Admin dashboard layout
    const adminLayout: DashboardLayout = {
      id: "layout_admin",
      name: "Administrator Dashboard",
      description: "Comprehensive dashboard for system administrators",
      role: "ADMIN",
      widgets: [
        {
          id: "admin_overview",
          type: "metric",
          title: "System Overview",
          description: "Key system metrics and statistics",
          component: () =>
            React.createElement("div", {}, "System Overview Widget"),
          size: "large",
          position: { x: 0, y: 0, w: 4, h: 2 },
          isVisible: true,
        },
        {
          id: "admin_users",
          type: "chart",
          title: "User Analytics",
          description: "User registration and activity trends",
          component: () =>
            React.createElement("div", {}, "User Analytics Widget"),
          size: "medium",
          position: { x: 4, y: 0, w: 2, h: 2 },
          isVisible: true,
        },
        {
          id: "admin_revenue",
          type: "chart",
          title: "Revenue Overview",
          description: "Revenue and payment analytics",
          component: () =>
            React.createElement("div", {}, "Revenue Overview Widget"),
          size: "medium",
          position: { x: 6, y: 0, w: 2, h: 2 },
          isVisible: true,
        },
        {
          id: "admin_alerts",
          type: "table",
          title: "System Alerts",
          description: "Recent system alerts and issues",
          component: () =>
            React.createElement("div", {}, "System Alerts Widget"),
          size: "medium",
          position: { x: 0, y: 2, w: 3, h: 2 },
          isVisible: true,
        },
        {
          id: "admin_activities",
          type: "table",
          title: "Recent Activities",
          description: "Recent system activities and changes",
          component: () =>
            React.createElement("div", {}, "Recent Activities Widget"),
          size: "medium",
          position: { x: 3, y: 2, w: 3, h: 2 },
          isVisible: true,
        },
        {
          id: "admin_performance",
          type: "chart",
          title: "System Performance",
          description: "System performance metrics",
          component: () =>
            React.createElement("div", {}, "System Performance Widget"),
          size: "medium",
          position: { x: 6, y: 2, w: 2, h: 2 },
          isVisible: true,
        },
      ],
      layout: {
        columns: 8,
        rowHeight: 100,
        margin: [16, 16],
        containerPadding: [16, 16],
      },
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Manager dashboard layout
    const managerLayout: DashboardLayout = {
      id: "layout_manager",
      name: "Manager Dashboard",
      description: "Operations dashboard for managers",
      role: "MANAGER",
      widgets: [
        {
          id: "manager_overview",
          type: "metric",
          title: "Operations Overview",
          description: "Key operational metrics",
          component: () =>
            React.createElement("div", {}, "Operations Overview Widget"),
          size: "large",
          position: { x: 0, y: 0, w: 4, h: 2 },
          isVisible: true,
        },
        {
          id: "manager_trips",
          type: "chart",
          title: "Trip Statistics",
          description: "Trip performance and utilization",
          component: () =>
            React.createElement("div", {}, "Trip Statistics Widget"),
          size: "medium",
          position: { x: 4, y: 0, w: 2, h: 2 },
          isVisible: true,
        },
        {
          id: "manager_revenue",
          type: "chart",
          title: "Revenue Analytics",
          description: "Revenue trends and breakdown",
          component: () =>
            React.createElement("div", {}, "Revenue Analytics Widget"),
          size: "medium",
          position: { x: 6, y: 0, w: 2, h: 2 },
          isVisible: true,
        },
        {
          id: "manager_drivers",
          type: "table",
          title: "Driver Status",
          description: "Current driver availability and status",
          component: () =>
            React.createElement("div", {}, "Driver Status Widget"),
          size: "medium",
          position: { x: 0, y: 2, w: 4, h: 2 },
          isVisible: true,
        },
        {
          id: "manager_vehicles",
          type: "table",
          title: "Vehicle Status",
          description: "Vehicle availability and maintenance status",
          component: () =>
            React.createElement("div", {}, "Vehicle Status Widget"),
          size: "medium",
          position: { x: 4, y: 2, w: 4, h: 2 },
          isVisible: true,
        },
      ],
      layout: {
        columns: 8,
        rowHeight: 100,
        margin: [16, 16],
        containerPadding: [16, 16],
      },
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Driver dashboard layout
    const driverLayout: DashboardLayout = {
      id: "layout_driver",
      name: "Driver Dashboard",
      description: "Dashboard for drivers",
      role: "DRIVER",
      widgets: [
        {
          id: "driver_schedule",
          type: "calendar",
          title: "My Schedule",
          description: "Upcoming trips and assignments",
          component: () => React.createElement("div", {}, "My Schedule Widget"),
          size: "large",
          position: { x: 0, y: 0, w: 4, h: 3 },
          isVisible: true,
        },
        {
          id: "driver_performance",
          type: "metric",
          title: "Performance Metrics",
          description: "Personal performance statistics",
          component: () =>
            React.createElement("div", {}, "Performance Metrics Widget"),
          size: "medium",
          position: { x: 4, y: 0, w: 2, h: 1 },
          isVisible: true,
        },
        {
          id: "driver_earnings",
          type: "metric",
          title: "Earnings Summary",
          description: "Recent earnings summary",
          component: () =>
            React.createElement("div", {}, "Earnings Summary Widget"),
          size: "medium",
          position: { x: 6, y: 0, w: 2, h: 1 },
          isVisible: true,
        },
        {
          id: "driver_notifications",
          type: "table",
          title: "Notifications",
          description: "Recent notifications and alerts",
          component: () =>
            React.createElement("div", {}, "Notifications Widget"),
          size: "medium",
          position: { x: 4, y: 1, w: 4, h: 2 },
          isVisible: true,
        },
      ],
      layout: {
        columns: 8,
        rowHeight: 100,
        margin: [16, 16],
        containerPadding: [16, 16],
      },
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Passenger dashboard layout
    const passengerLayout: DashboardLayout = {
      id: "layout_passenger",
      name: "Passenger Dashboard",
      description: "Dashboard for passengers",
      role: "PASSENGER",
      widgets: [
        {
          id: "passenger_bookings",
          type: "table",
          title: "My Bookings",
          description: "Current and upcoming bookings",
          component: () => React.createElement("div", {}, "My Bookings Widget"),
          size: "large",
          position: { x: 0, y: 0, w: 4, h: 2 },
          isVisible: true,
        },
        {
          id: "passenger_quick_book",
          type: "custom",
          title: "Quick Booking",
          description: "Quick booking interface",
          component: () =>
            React.createElement("div", {}, "Quick Booking Widget"),
          size: "medium",
          position: { x: 4, y: 0, w: 2, h: 1 },
          isVisible: true,
        },
        {
          id: "passenger_favorites",
          type: "custom",
          title: "Favorite Routes",
          description: "Quick access to favorite routes",
          component: () =>
            React.createElement("div", {}, "Favorite Routes Widget"),
          size: "medium",
          position: { x: 6, y: 0, w: 2, h: 1 },
          isVisible: true,
        },
        {
          id: "passenger_notifications",
          type: "table",
          title: "Notifications",
          description: "Recent notifications and updates",
          component: () =>
            React.createElement("div", {}, "Notifications Widget"),
          size: "medium",
          position: { x: 4, y: 1, w: 4, h: 1 },
          isVisible: true,
        },
      ],
      layout: {
        columns: 8,
        rowHeight: 100,
        margin: [16, 16],
        containerPadding: [16, 16],
      },
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.layouts.set(adminLayout.id, adminLayout);
    this.layouts.set(managerLayout.id, managerLayout);
    this.layouts.set(driverLayout.id, driverLayout);
    this.layouts.set(passengerLayout.id, passengerLayout);
  }

  // Role management
  async createRole(
    role: Omit<Role, "id" | "createdAt" | "updatedAt">
  ): Promise<Role> {
    const newRole: Role = {
      ...role,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.roles.set(newRole.id, newRole);
    return newRole;
  }

  async updateRole(id: string, updates: Partial<Role>): Promise<Role | null> {
    const role = this.roles.get(id);
    if (!role) return null;

    const updatedRole: Role = {
      ...role,
      ...updates,
      updatedAt: new Date(),
    };

    this.roles.set(id, updatedRole);
    return updatedRole;
  }

  async deleteRole(id: string): Promise<boolean> {
    const role = this.roles.get(id);
    if (!role || role.isSystem) return false;

    return this.roles.delete(id);
  }

  async getRole(id: string): Promise<Role | null> {
    return this.roles.get(id) || null;
  }

  async getRoles(): Promise<Role[]> {
    return Array.from(this.roles.values());
  }

  async getRoleByName(name: UserRole): Promise<Role | null> {
    const roles = Array.from(this.roles.values());
    return roles.find((role) => role.name === name) || null;
  }

  // Permission management
  async getPermissions(): Promise<Permission[]> {
    return Array.from(this.permissions.values());
  }

  async getPermission(id: string): Promise<Permission | null> {
    return this.permissions.get(id) || null;
  }

  // Dashboard layout management
  async createLayout(
    layout: Omit<DashboardLayout, "id" | "createdAt" | "updatedAt">
  ): Promise<DashboardLayout> {
    const newLayout: DashboardLayout = {
      ...layout,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.layouts.set(newLayout.id, newLayout);
    return newLayout;
  }

  async updateLayout(
    id: string,
    updates: Partial<DashboardLayout>
  ): Promise<DashboardLayout | null> {
    const layout = this.layouts.get(id);
    if (!layout) return null;

    const updatedLayout: DashboardLayout = {
      ...layout,
      ...updates,
      updatedAt: new Date(),
    };

    this.layouts.set(id, updatedLayout);
    return updatedLayout;
  }

  async deleteLayout(id: string): Promise<boolean> {
    const layout = this.layouts.get(id);
    if (!layout || layout.isDefault) return false;

    return this.layouts.delete(id);
  }

  async getLayout(id: string): Promise<DashboardLayout | null> {
    return this.layouts.get(id) || null;
  }

  async getLayouts(role?: UserRole): Promise<DashboardLayout[]> {
    const layouts = Array.from(this.layouts.values());
    return role ? layouts.filter((l) => l.role === role) : layouts;
  }

  async getDefaultLayout(role: UserRole): Promise<DashboardLayout | null> {
    const layouts = await this.getLayouts(role);
    return layouts.find((l) => l.isDefault) || null;
  }

  // Permission checking
  hasPermission(userRole: UserRole, permission: string): boolean {
    const role = Array.from(this.roles.values()).find(
      (r) => r.name === userRole
    );
    if (!role) return false;

    return role.permissions.includes(permission);
  }

  hasAnyPermission(userRole: UserRole, permissions: string[]): boolean {
    return permissions.some((permission) =>
      this.hasPermission(userRole, permission)
    );
  }

  hasAllPermissions(userRole: UserRole, permissions: string[]): boolean {
    return permissions.every((permission) =>
      this.hasPermission(userRole, permission)
    );
  }

  // Widget visibility
  getVisibleWidgets(
    userRole: UserRole,
    layout: DashboardLayout
  ): DashboardWidget[] {
    return layout.widgets.filter((widget) => {
      // Check if widget is visible
      if (!widget.isVisible) return false;

      // Check role-specific widgets
      if (widget.roles && !widget.roles.includes(userRole)) return false;

      // Check permission-based widgets
      if (widget.requiredPermissions) {
        return this.hasAllPermissions(userRole, widget.requiredPermissions);
      }

      return true;
    });
  }

  // Layout customization
  async customizeLayout(
    userId: string,
    layoutId: string,
    customizations: Customizations
  ): Promise<DashboardLayout | null> {
    const layout = this.layouts.get(layoutId);
    if (!layout) return null;

    // Create a customized copy of the layout
    const customizedLayout: DashboardLayout = {
      ...layout,
      id: `${layout.id}_${userId}`,
      widgets: layout.widgets.map((widget) => {
        const positionUpdate = customizations.widgetPositions?.find(
          (p) => p.id === widget.id
        );
        const visibilityUpdate = customizations.widgetVisibility?.find(
          (v) => v.id === widget.id
        );

        return {
          ...widget,
          position: positionUpdate?.position || widget.position,
          isVisible: visibilityUpdate?.isVisible ?? widget.isVisible,
        };
      }),
      updatedAt: new Date(),
    };

    this.layouts.set(customizedLayout.id, customizedLayout);
    return customizedLayout;
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// React hook for role-based dashboard
export function useRoleBasedDashboard(userRole: UserRole) {
  const [service] = useState(() => new RoleBasedDashboardService());
  const [layouts, setLayouts] = useState<DashboardLayout[]>([]);
  const [currentLayout, setCurrentLayout] = useState<DashboardLayout | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  const loadLayouts = async () => {
    setLoading(true);
    try {
      const roleLayouts = await service.getLayouts(userRole);
      setLayouts(roleLayouts);

      // Set default layout as current if none is selected
      if (!currentLayout && roleLayouts.length > 0) {
        const defaultLayout =
          roleLayouts.find((l) => l.isDefault) || roleLayouts[0];
        setCurrentLayout(defaultLayout);
      }
    } catch (error) {
      console.error("Failed to load layouts:", error);
    } finally {
      setLoading(false);
    }
  };

  const createLayout = async (
    layout: Omit<DashboardLayout, "id" | "createdAt" | "updatedAt">
  ) => {
    const newLayout = await service.createLayout(layout);
    setLayouts((prev) => [...prev, newLayout]);
    return newLayout;
  };

  const updateLayout = async (
    id: string,
    updates: Partial<DashboardLayout>
  ) => {
    const updatedLayout = await service.updateLayout(id, updates);
    if (updatedLayout) {
      setLayouts((prev) => prev.map((l) => (l.id === id ? updatedLayout : l)));
      if (currentLayout?.id === id) {
        setCurrentLayout(updatedLayout);
      }
    }
    return updatedLayout;
  };

  const deleteLayout = async (id: string) => {
    const success = await service.deleteLayout(id);
    if (success) {
      setLayouts((prev) => prev.filter((l) => l.id !== id));
      if (currentLayout?.id === id) {
        setCurrentLayout(null);
      }
    }
    return success;
  };

  const customizeLayout = async (
    userId: string,
    layoutId: string,
    customizations: Customizations
  ) => {
    const customizedLayout = await service.customizeLayout(
      userId,
      layoutId,
      customizations
    );
    if (customizedLayout) {
      setLayouts((prev) => [...prev, customizedLayout]);
      setCurrentLayout(customizedLayout);
    }
    return customizedLayout;
  };

  const hasPermission = (permission: string): boolean => {
    return service.hasPermission(userRole, permission);
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    return service.hasAnyPermission(userRole, permissions);
  };

  const hasAllPermissions = (permissions: string[]): boolean => {
    return service.hasAllPermissions(userRole, permissions);
  };

  const getVisibleWidgets = (layout: DashboardLayout): DashboardWidget[] => {
    return service.getVisibleWidgets(userRole, layout);
  };

  useEffect(() => {
    loadLayouts();
  }, [userRole]);

  return {
    layouts,
    currentLayout,
    loading,
    setCurrentLayout,
    loadLayouts,
    createLayout,
    updateLayout,
    deleteLayout,
    customizeLayout,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    getVisibleWidgets,
    service,
  };
}

// Permission-based component wrapper
export function PermissionGate({
  children,
  permissions,
  requireAll = false,
  userRole,
  fallback = null,
}: {
  children: React.ReactNode;
  permissions: string | string[];
  requireAll?: boolean;
  userRole: UserRole;
  fallback?: React.ReactNode;
}) {
  const service = new RoleBasedDashboardService();

  const permissionArray = Array.isArray(permissions)
    ? permissions
    : [permissions];
  const hasAccess = requireAll
    ? service.hasAllPermissions(userRole, permissionArray)
    : service.hasAnyPermission(userRole, permissionArray);

  return hasAccess
    ? React.createElement(React.Fragment, {}, children)
    : React.createElement(React.Fragment, {}, fallback);
}

// Role-based component wrapper
export function RoleGate({
  children,
  roles,
  userRole,
  fallback = null,
}: {
  children: React.ReactNode;
  roles: UserRole | UserRole[];
  userRole: UserRole;
  fallback?: React.ReactNode;
}) {
  const roleArray = Array.isArray(roles) ? roles : [roles];
  const hasAccess = roleArray.includes(userRole);

  return hasAccess
    ? React.createElement(React.Fragment, {}, children)
    : React.createElement(React.Fragment, {}, fallback);
}

// Dashboard widget component
export function DashboardWidget({
  widget,
  userRole,
  onEdit,
  onDelete,
  onResize,
  onMove,
}: {
  widget: DashboardWidget;
  userRole: UserRole;
  onEdit?: (widget: DashboardWidget) => void;
  onDelete?: (widgetId: string) => void;
  onResize?: (widgetId: string, size: { w: number; h: number }) => void;
  onMove?: (widgetId: string, position: { x: number; y: number }) => void;
}) {
  const service = new RoleBasedDashboardService();
  const hasPermission = service.hasPermission(userRole, "dashboard.customize");

  return React.createElement(
    "div",
    {
      className: `dashboard-widget widget-${widget.size} ${
        !widget.isVisible ? "hidden" : ""
      }`,
      style: {
        position: "absolute",
        left: widget.position.x * 100,
        top: widget.position.y * 100,
        width: widget.position.w * 100,
        height: widget.position.h * 100,
      },
    },
    [
      // Widget header
      React.createElement(
        "div",
        {
          key: "header",
          className: "widget-header",
        },
        [
          React.createElement("h3", { key: "title" }, widget.title),
          widget.description
            ? React.createElement(
                "p",
                { key: "description", className: "widget-description" },
                widget.description
              )
            : null,
          hasPermission
            ? React.createElement(
                "div",
                { key: "actions", className: "widget-actions" },
                [
                  onEdit
                    ? React.createElement(
                        "button",
                        {
                          key: "edit",
                          onClick: () => onEdit(widget),
                          className: "widget-edit-btn",
                        },
                        "Edit"
                      )
                    : null,
                  onDelete
                    ? React.createElement(
                        "button",
                        {
                          key: "delete",
                          onClick: () => onDelete(widget.id),
                          className: "widget-delete-btn",
                        },
                        "Delete"
                      )
                    : null,
                ]
              )
            : null,
        ]
      ),

      // Widget content
      React.createElement(
        "div",
        {
          key: "content",
          className: "widget-content",
        },
        [
          React.createElement(widget.component, {
            key: "component",
            widget,
            userRole,
          }),
        ]
      ),

      // Resize handles (if user has permission)
      hasPermission
        ? React.createElement(
            "div",
            {
              key: "resize-handles",
              className: "resize-handles",
            },
            [
              React.createElement("div", {
                key: "resize-se",
                className: "resize-handle resize-se",
                onMouseDown: (e) => {
                  // Handle resize logic here
                  if (onResize) {
                    // Implement resize functionality
                  }
                },
              }),
            ]
          )
        : null,
    ]
  );
}

// Dashboard layout component
export function DashboardLayout({
  layout,
  userRole,
  onWidgetUpdate,
  onLayoutUpdate,
  editable = false,
}: {
  layout: DashboardLayout;
  userRole: UserRole;
  onWidgetUpdate?: (widget: DashboardWidget) => void;
  onLayoutUpdate?: (layout: DashboardLayout) => void;
  editable?: boolean;
}) {
  const service = new RoleBasedDashboardService();
  const visibleWidgets = service.getVisibleWidgets(userRole, layout);

  return React.createElement(
    "div",
    {
      className: "dashboard-layout",
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${layout.layout.columns}, 1fr)`,
        gap: `${layout.layout.margin[0]}px`,
        padding: `${layout.layout.containerPadding[0]}px`,
      },
    },
    [
      visibleWidgets.map((widget) =>
        React.createElement(DashboardWidget, {
          key: widget.id,
          widget,
          userRole,
          onEdit: editable ? onWidgetUpdate : undefined,
          onDelete: editable
            ? (widgetId) => {
                const updatedWidgets = layout.widgets.filter(
                  (w) => w.id !== widgetId
                );
                onLayoutUpdate?.({ ...layout, widgets: updatedWidgets });
              }
            : undefined,
        })
      ),
    ]
  );
}
