import { loginClient, logoutClient } from "@/lib/auth-api";
import { useAuth as useAuthContext } from "@/providers/AuthProvider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Re-export the main useAuth hook
export { useAuth } from "@/providers/AuthProvider";

// Hook for login functionality
export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: loginClient,
    onSuccess: (result) => {
      if (!result.error) {
        // Invalidate and refetch session data
        queryClient.invalidateQueries({ queryKey: ["session"] });
        queryClient.invalidateQueries({ queryKey: ["currentUser"] });
        router.push("/admin");
      }
    },
  });
}

// Hook for logout functionality
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutClient,
    onSuccess: () => {
      // Clear all cached auth data
      queryClient.clear();
    },
  });
}

// Hook for checking specific permissions
export function usePermissions() {
  const { hasPermission, hasRole, user } = useAuthContext();

  // System admins and admins have all permissions
  const isSystemOrAdmin =
    user?.userType === "SYSTEM" || user?.userType === "ADMIN";

  return {
    canManageUsers:
      isSystemOrAdmin ||
      hasPermission("user:create") ||
      hasPermission("user:update") ||
      hasPermission("user:delete") ||
      hasRole("ADMIN"),
    canManageDrivers:
      isSystemOrAdmin ||
      hasPermission("driver:create") ||
      hasPermission("driver:update") ||
      hasPermission("driver:delete") ||
      hasRole("ADMIN"),
    canManageVehicles:
      isSystemOrAdmin ||
      hasPermission("vehicle:create") ||
      hasPermission("vehicle:update") ||
      hasPermission("vehicle:delete") ||
      hasRole("ADMIN"),
    canManageRoutes:
      isSystemOrAdmin ||
      hasPermission("route:create") ||
      hasPermission("route:update") ||
      hasPermission("route:delete") ||
      hasRole("ADMIN"),
    canViewAnalytics:
      isSystemOrAdmin || hasPermission("analytics:read") || hasRole("ADMIN"),
    canManageBookings:
      isSystemOrAdmin ||
      hasPermission("booking:create") ||
      hasPermission("booking:update") ||
      hasPermission("booking:cancel") ||
      hasRole("ADMIN") ||
      hasRole("DRIVER"),
    canViewBookings:
      isSystemOrAdmin || hasPermission("booking:read") || hasRole("PASSENGER"),
  };
}

// Hook for role-based access control
export function useRoleAccess() {
  const { isAdmin, isDriver, isPassenger, hasRole } = useAuthContext();

  return {
    isAdmin,
    isDriver,
    isPassenger,
    isSystemAdmin: hasRole("SYSTEM_ADMIN"),
    isManager: hasRole("MANAGER"),
    canAccessAdminPanel: isAdmin || hasRole("MANAGER"),
    canAccessDriverPanel: isDriver || isAdmin,
    canAccessPassengerPortal: isPassenger || isAdmin,
  };
}

// Hook for authentication state with loading states
export function useAuthState() {
  const { isAuthenticated, isLoading, user, session } = useAuthContext();

  return {
    isAuthenticated,
    isLoading,
    user,
    session,
    isAuthenticating: isLoading,
    isReady: !isLoading,
  };
}

// Hook for redirecting unauthenticated users
export function useRequireAuth(redirectTo: string = "/login") {
  const { isAuthenticated, isLoading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(
        `${redirectTo}?redirect=${encodeURIComponent(window.location.pathname)}`
      );
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  return { isAuthenticated, isLoading };
}

// Hook for redirecting authenticated users (e.g., from login page)
export function useRedirectIfAuthenticated(redirectTo: string = "/dashboard") {
  const { isAuthenticated, isLoading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, isLoading, router, redirectTo]);

  return { isAuthenticated, isLoading };
}
