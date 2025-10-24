"use client";

import { getCurrentUserClient, getSessionClient } from "@/lib/auth-api";
import { Permission, SessionData, User, UserType } from "@/types/backend";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import React, { createContext, useContext } from "react";

interface UserWithPermissions extends User {
  permissions?: Permission[];
}

interface AuthContextType {
  user: User | null;
  session: SessionData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasRole: (roleName: string) => boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  isAdmin: boolean;
  isDriver: boolean;
  isPassenger: boolean;
  refetch: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  // Query for session data
  const {
    data: session,
    isLoading: sessionLoading,
    refetch: refetchSession,
  } = useQuery({
    queryKey: ["session"],
    queryFn: getSessionClient,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });

  console.log("sessionData=================================, ", session);

  // Query for current user data
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUserClient,
    enabled: !!session, // Only fetch user if we have a session
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });

  const isLoading = sessionLoading || userLoading;
  const isAuthenticated = !!session && !!user;

  // Debug logging
  console.log("AuthProvider state:", {
    sessionLoading,
    userLoading,
    isLoading,
    session: !!session,
    user: !!user,
    isAuthenticated,
    sessionRoles: session?.roles?.map((r) => r.name),
    userPermissions: (user as UserWithPermissions)?.permissions?.map(
      (p) => p.name
    ),
    userType: user?.userType,
  });

  // Helper functions - use user permissions since getCurrentUser has them
  const hasRole = (roleName: string): boolean => {
    // Check user type first (SYSTEM, ADMIN, DRIVER, PASSENGER)
    if (user?.userType === roleName) return true;

    // Check roles from user data (getCurrentUser returns permissions, but roles might be in session)
    if (session?.roles) {
      return session.roles.some((role) => role.name === roleName);
    }

    return false;
  };

  const hasPermission = (permission: string): boolean => {
    // System admins and admins have all permissions
    if (
      user?.userType === UserType.SYSTEM ||
      user?.userType === UserType.ADMIN
    ) {
      return true;
    }

    const userWithPermissions = user as UserWithPermissions;
    if (!userWithPermissions?.permissions) return false;
    return userWithPermissions.permissions.some(
      (perm) => perm.name === permission
    );
  };

  const hasAnyPermission = (permissions: string[]): boolean => {
    // System admins and admins have all permissions
    if (
      user?.userType === UserType.SYSTEM ||
      user?.userType === UserType.ADMIN
    ) {
      return true;
    }

    const userWithPermissions = user as UserWithPermissions;
    if (!userWithPermissions?.permissions) return false;
    return permissions.some((permission) =>
      userWithPermissions.permissions!.some((perm) => perm.name === permission)
    );
  };

  const hasAllPermissions = (permissions: string[]): boolean => {
    // System admins and admins have all permissions
    if (
      user?.userType === UserType.SYSTEM ||
      user?.userType === UserType.ADMIN
    ) {
      return true;
    }

    const userWithPermissions = user as UserWithPermissions;
    if (!userWithPermissions?.permissions) return false;
    return permissions.every((permission) =>
      userWithPermissions.permissions!.some((perm) => perm.name === permission)
    );
  };

  const isAdmin = user?.userType === UserType.ADMIN || hasRole("ADMIN");
  const isDriver = user?.userType === UserType.DRIVER || hasRole("DRIVER");
  const isPassenger =
    user?.userType === UserType.PASSENGER || hasRole("PASSENGER");

  const refetch = () => {
    refetchSession();
    queryClient.invalidateQueries({ queryKey: ["currentUser"] });
  };

  const value: AuthContextType = {
    user: user || null,
    session: session || null,
    isLoading,
    isAuthenticated,
    hasRole,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    isDriver,
    isPassenger,
    refetch,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
