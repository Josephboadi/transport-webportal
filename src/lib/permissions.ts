// Permission constants for RBAC system
export const PERMISSIONS = {
  // User Management
  USER_READ: "user:read",
  USER_CREATE: "user:create",
  USER_UPDATE: "user:update",
  USER_DELETE: "user:delete",

  // Permission Management
  PERMISSION_READ: "permission:read",
  PERMISSION_ASSIGN: "permission:assign",
  PERMISSION_REVOKE: "permission:revoke",

  // Location Management
  LOCATION_READ: "location:read",
  LOCATION_CREATE: "location:create",
  LOCATION_UPDATE: "location:update",
  LOCATION_DELETE: "location:delete",

  // Route Management
  ROUTE_READ: "route:read",
  ROUTE_CREATE: "route:create",
  ROUTE_UPDATE: "route:update",
  ROUTE_DELETE: "route:delete",

  // Driver Management
  DRIVER_READ: "driver:read",
  DRIVER_CREATE: "driver:create",
  DRIVER_UPDATE: "driver:update",
  DRIVER_DELETE: "driver:delete",

  // Vehicle Management
  VEHICLE_READ: "vehicle:read",
  VEHICLE_CREATE: "vehicle:create",
  VEHICLE_UPDATE: "vehicle:update",
  VEHICLE_DELETE: "vehicle:delete",

  // Trip Management
  TRIP_READ: "trip:read",
  TRIP_CREATE: "trip:create",
  TRIP_UPDATE: "trip:update",
  TRIP_DELETE: "trip:delete",
  TRIP_CANCEL: "trip:cancel",

  // Booking Management
  BOOKING_READ: "booking:read",
  BOOKING_CREATE: "booking:create",
  BOOKING_UPDATE: "booking:update",
  BOOKING_CANCEL: "booking:cancel",

  // Payment Management
  PAYMENT_READ: "payment:read",
  PAYMENT_PROCESS: "payment:process",
  PAYMENT_REFUND: "payment:refund",

  // Notification Management
  NOTIFICATION_READ: "notification:read",
  NOTIFICATION_SEND: "notification:send",

  // Analytics
  ANALYTICS_READ: "analytics:read",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const PERMISSION_GROUPS = {
  USER_MANAGEMENT: [
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.USER_DELETE,
  ],
  PERMISSION_MANAGEMENT: [
    PERMISSIONS.PERMISSION_READ,
    PERMISSIONS.PERMISSION_ASSIGN,
    PERMISSIONS.PERMISSION_REVOKE,
  ],
  LOCATION_MANAGEMENT: [
    PERMISSIONS.LOCATION_READ,
    PERMISSIONS.LOCATION_CREATE,
    PERMISSIONS.LOCATION_UPDATE,
    PERMISSIONS.LOCATION_DELETE,
  ],
  ROUTE_MANAGEMENT: [
    PERMISSIONS.ROUTE_READ,
    PERMISSIONS.ROUTE_CREATE,
    PERMISSIONS.ROUTE_UPDATE,
    PERMISSIONS.ROUTE_DELETE,
  ],
  DRIVER_MANAGEMENT: [
    PERMISSIONS.DRIVER_READ,
    PERMISSIONS.DRIVER_CREATE,
    PERMISSIONS.DRIVER_UPDATE,
    PERMISSIONS.DRIVER_DELETE,
  ],
  VEHICLE_MANAGEMENT: [
    PERMISSIONS.VEHICLE_READ,
    PERMISSIONS.VEHICLE_CREATE,
    PERMISSIONS.VEHICLE_UPDATE,
    PERMISSIONS.VEHICLE_DELETE,
  ],
  TRIP_MANAGEMENT: [
    PERMISSIONS.TRIP_READ,
    PERMISSIONS.TRIP_CREATE,
    PERMISSIONS.TRIP_UPDATE,
    PERMISSIONS.TRIP_DELETE,
    PERMISSIONS.TRIP_CANCEL,
  ],
  BOOKING_MANAGEMENT: [
    PERMISSIONS.BOOKING_READ,
    PERMISSIONS.BOOKING_CREATE,
    PERMISSIONS.BOOKING_UPDATE,
    PERMISSIONS.BOOKING_CANCEL,
  ],
  PAYMENT_MANAGEMENT: [
    PERMISSIONS.PAYMENT_READ,
    PERMISSIONS.PAYMENT_PROCESS,
    PERMISSIONS.PAYMENT_REFUND,
  ],
  NOTIFICATION_MANAGEMENT: [
    PERMISSIONS.NOTIFICATION_READ,
    PERMISSIONS.NOTIFICATION_SEND,
  ],
  ANALYTICS: [PERMISSIONS.ANALYTICS_READ],
} as const;
