"use client";

import { useAuthState } from "@/hooks/useAuth";
import { useAuth } from "@/providers/AuthProvider";
import { Permission, User } from "@/types/backend";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";

interface UserWithPermissions extends User {
  permissions?: Permission[];
}

interface ServerProtectedLayoutProps {
  children: ReactNode;
  requiredPermissions?: string[];
  requireAll?: boolean;
  requireAuth?: boolean;
}

export function ServerProtectedLayout({
  children,
  requiredPermissions = [],
  requireAll = false,
  requireAuth = true,
}: ServerProtectedLayoutProps) {
  const { isAuthenticated, isLoading, user } = useAuthState();
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (requireAuth && !isAuthenticated) {
        router.push("/auth/login");
        return;
      }

      // System admins and admins bypass all permission checks
      const isSystemOrAdmin =
        user?.userType === "SYSTEM" || user?.userType === "ADMIN";

      // Check permissions if required
      if (requiredPermissions.length > 0 && user && !isSystemOrAdmin) {
        // Use the actual permission checking functions from AuthProvider
        const hasRequiredPermissions = requireAll
          ? hasAllPermissions(requiredPermissions)
          : hasAnyPermission(requiredPermissions);

        console.log("requireAll", requireAll);
        console.log("requiredPermissions", requiredPermissions);
        console.log("hasRequiredPermissions", hasRequiredPermissions);
        console.log("userType", user?.userType);

        if (!hasRequiredPermissions) {
          router.push("/unauthorized");
          return;
        }
      }
    }
  }, [
    isAuthenticated,
    isLoading,
    user,
    requireAuth,
    requiredPermissions,
    requireAll,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    router,
  ]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // Don't render children if not authenticated and auth is required
  if (requireAuth && !isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
