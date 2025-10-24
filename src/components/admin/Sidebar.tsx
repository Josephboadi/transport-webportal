"use client";

import { logout } from "@/actions/auth";
import {
  PERMISSIONS,
  PERMISSION_GROUPS,
  type Permission,
} from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment } from "react";
import { PermissionGuard } from "../auth/PermissionGuard";

interface NavItem {
  name: string;
  href: string;
  icon: string;
  permissions: Permission[];
  requireAll?: boolean;
}

const navigationItems: NavItem[] = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: "📊",
    permissions: [PERMISSIONS.ANALYTICS_READ],
  },
  {
    name: "Users",
    href: "/admin/users",
    icon: "👥",
    permissions: [...PERMISSION_GROUPS.USER_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Permissions",
    href: "/admin/permissions",
    icon: "🔐",
    permissions: [...PERMISSION_GROUPS.PERMISSION_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Locations",
    href: "/admin/locations",
    icon: "📍",
    permissions: [...PERMISSION_GROUPS.LOCATION_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Routes",
    href: "/admin/routes",
    icon: "🛣️",
    permissions: [...PERMISSION_GROUPS.ROUTE_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Drivers",
    href: "/admin/drivers",
    icon: "🚗",
    permissions: [...PERMISSION_GROUPS.DRIVER_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Vehicles",
    href: "/admin/vehicles",
    icon: "🚐",
    permissions: [...PERMISSION_GROUPS.VEHICLE_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Trips",
    href: "/admin/trips",
    icon: "🚌",
    permissions: [...PERMISSION_GROUPS.TRIP_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Bookings",
    href: "/admin/bookings",
    icon: "📋",
    permissions: [...PERMISSION_GROUPS.BOOKING_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Payments",
    href: "/admin/payments",
    icon: "💳",
    permissions: [...PERMISSION_GROUPS.PAYMENT_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Notifications",
    href: "/admin/notifications",
    icon: "🔔",
    permissions: [...PERMISSION_GROUPS.NOTIFICATION_MANAGEMENT],
    requireAll: false,
  },
  {
    name: "Analytics",
    href: "/admin/analytics",
    icon: "📈",
    permissions: [...PERMISSION_GROUPS.ANALYTICS],
  },
  {
    name: "Profile",
    href: "/admin/profile",
    icon: "👤",
    permissions: [PERMISSIONS.USER_UPDATE],
  },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  isMobile: boolean;
  onClose: () => void;
}

export function Sidebar({
  isCollapsed,
  onToggle,
  isMobile,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push("/auth/login");
  };

  const handleNavClick = (href: string) => {
    if (isMobile) {
      onClose();
    }
  };

  return (
    <div
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-gray-200 dark:bg-gray-800 dark:border-gray-700 transition-all duration-300 ease-in-out",
        isCollapsed ? "w-16" : "w-64",
        isMobile && !isCollapsed
          ? "translate-x-0"
          : isMobile
          ? "-translate-x-full"
          : "translate-x-0"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        {!isCollapsed && (
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            Admin Portal
          </h1>
        )}
        <button
          onClick={isMobile ? onClose : onToggle}
          className="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
        >
          {isMobile ? (
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navigationItems.map((item) => (
          <PermissionGuard
            key={item.href}
            permissions={item.permissions}
            requireAll={item.requireAll}
            showFallback={false}
          >
            <Fragment key={item.href}>
              <Link
                href={item.href}
                onClick={() => handleNavClick(item.href)}
                className={cn(
                  "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-150 ease-in-out",
                  pathname === item.href
                    ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-100"
                )}
              >
                <span className="text-lg">{item.icon}</span>
                {!isCollapsed && <span className="ml-3">{item.name}</span>}
                {isCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white dark:bg-gray-700 dark:text-gray-100 text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                    {item.name}
                  </div>
                )}
              </Link>
            </Fragment>
          </PermissionGuard>
        ))}
      </nav>

      {/* User Section */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        {!isCollapsed && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {user?.email}
            </p>
          </div>
        )}
        <div className="space-y-2">
          {!isCollapsed && (
            <Link
              href="/auth/forgot-password"
              className="block w-full text-left px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors duration-150"
            >
              Forgot Password?
            </Link>
          )}
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center w-full px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors duration-150",
              isCollapsed && "justify-center"
            )}
          >
            <span>🚪</span>
            {!isCollapsed && <span className="ml-3">Logout</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
