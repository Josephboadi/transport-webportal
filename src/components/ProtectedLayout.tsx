"use client";

import { useAuth } from "@/providers/AuthProvider";
import { UserType } from "@/types/backend";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface ProtectedLayoutProps {
  children: React.ReactNode;
  requiredRole?: UserType;
  requireAuth?: boolean;
  redirectTo?: string;
}

export function ProtectedLayout({
  children,
  requiredRole,
  requireAuth = true,
  redirectTo = "/login",
}: ProtectedLayoutProps) {
  const { isAuthenticated, isLoading, user, hasRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return; // Still loading, don't redirect yet

    if (requireAuth && !isAuthenticated) {
      // Not authenticated, redirect to login
      router.push(
        `${redirectTo}?redirect=${encodeURIComponent(window.location.pathname)}`
      );
      return;
    }

    if (
      requiredRole &&
      user?.userType !== requiredRole &&
      !hasRole(requiredRole)
    ) {
      // Doesn't have required role, redirect to dashboard or show unauthorized
      router.push("/admin?error=unauthorized");
      return;
    }
  }, [
    isAuthenticated,
    isLoading,
    user,
    requiredRole,
    hasRole,
    router,
    requireAuth,
    redirectTo,
  ]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // If not authenticated and auth is required, don't render children
  if (requireAuth && !isAuthenticated) {
    return null;
  }

  // If authenticated but doesn't have required role, don't render children
  if (
    requiredRole &&
    user &&
    user.userType !== requiredRole &&
    !hasRole(requiredRole)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            Access Denied
          </h1>
          <p className="text-gray-600">
            You don&#39;t have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// Convenience components for common use cases
export function AdminOnlyLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedLayout requiredRole={UserType.ADMIN}>{children}</ProtectedLayout>
  );
}

export function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedLayout requireAuth={true}>{children}</ProtectedLayout>;
}

export function DriverOrAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, isAdmin, isDriver } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (!isAdmin && !isDriver) {
      router.push("/dashboard?error=unauthorized");
      return;
    }
  }, [isAuthenticated, isLoading, isAdmin, isDriver, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!isAuthenticated || (!isAdmin && !isDriver)) {
    return null;
  }

  return <>{children}</>;
}
