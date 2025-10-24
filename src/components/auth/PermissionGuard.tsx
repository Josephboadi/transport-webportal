"use client";

import { Permission } from "@/lib/permissions";
import { useAuth } from "@/providers/AuthProvider";
import React from "react";

interface PermissionGuardProps {
  children: React.ReactNode;
  permission?: Permission | Permission[];
  permissions?: Permission[];
  requireAll?: boolean; // If true, requires all permissions; if false, requires any
  fallback?: React.ReactNode;
  showFallback?: boolean;
}

/**
 * PermissionGuard component that conditionally renders children based on user permissions
 */
export function PermissionGuard({
  children,
  permission,
  permissions,
  requireAll = false,
  fallback = null,
  showFallback = false,
}: PermissionGuardProps) {
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAuthenticated,
  } = useAuth();

  // If not authenticated, don't render anything
  if (!isAuthenticated) {
    return showFallback ? <>{fallback}</> : null;
  }

  // Determine the permissions to check
  const permsToCheck = permission
    ? Array.isArray(permission)
      ? permission
      : [permission]
    : permissions || [];

  // If no permissions specified, render children
  if (permsToCheck.length === 0) {
    return <>{children}</>;
  }

  // Check permissions
  const hasAccess = requireAll
    ? hasAllPermissions(permsToCheck)
    : hasAnyPermission(permsToCheck);

  if (hasAccess) {
    return <>{children}</>;
  }

  return showFallback ? <>{fallback}</> : null;
}

interface WithPermissionOptions {
  permission?: Permission | Permission[];
  permissions?: Permission[];
  requireAll?: boolean;
  fallback?: React.ReactNode;
  showFallback?: boolean;
}

/**
 * Higher-order component that wraps a component with permission checking
 */
export function withPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: WithPermissionOptions
) {
  const {
    permission,
    permissions,
    requireAll = false,
    fallback = null,
    showFallback = false,
  } = options;

  const WithPermissionComponent = (props: P) => (
    <PermissionGuard
      permission={permission}
      permissions={permissions}
      requireAll={requireAll}
      fallback={fallback}
      showFallback={showFallback}
    >
      <WrappedComponent {...props} />
    </PermissionGuard>
  );

  WithPermissionComponent.displayName = `withPermission(${
    WrappedComponent.displayName || WrappedComponent.name
  })`;

  return WithPermissionComponent;
}

/**
 * Hook for conditional rendering based on permissions
 */
export function usePermissionCheck() {
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAuthenticated,
  } = useAuth();

  const checkPermission = React.useCallback(
    (permission: Permission | Permission[], requireAll = false) => {
      if (!isAuthenticated) return false;

      const perms = Array.isArray(permission) ? permission : [permission];
      return requireAll ? hasAllPermissions(perms) : hasAnyPermission(perms);
    },
    [hasAnyPermission, hasAllPermissions, isAuthenticated]
  );

  const checkAnyPermission = React.useCallback(
    (permissions: Permission[]) => {
      if (!isAuthenticated) return false;
      return hasAnyPermission(permissions);
    },
    [hasAnyPermission, isAuthenticated]
  );

  const checkAllPermissions = React.useCallback(
    (permissions: Permission[]) => {
      if (!isAuthenticated) return false;
      return hasAllPermissions(permissions);
    },
    [hasAllPermissions, isAuthenticated]
  );

  return {
    checkPermission,
    checkAnyPermission,
    checkAllPermissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
}
