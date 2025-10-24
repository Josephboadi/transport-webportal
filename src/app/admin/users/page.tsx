"use client";

import { FetchUsersParams, UserSearchFilters } from "@/actions/users";
import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination } from "@/components/ui/pagination";
import { UserFilters } from "@/components/users/UserFilters";
import { UserTable } from "@/components/users/UserTable";
import { useUserFilters, useUsers } from "@/hooks/useUsers";
import { PERMISSIONS } from "@/lib/permissions";
import { Clock, Plus, UserCheck, Users, UserX } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function UsersPage() {
  const { defaultFilters, defaultPagination } = useUserFilters();
  const [filters, setFilters] = useState<UserSearchFilters>(defaultFilters);
  const [pagination, setPagination] =
    useState<FetchUsersParams>(defaultPagination);

  const params = useMemo(
    () => ({
      ...pagination,
      filters,
    }),
    [pagination, filters]
  );

  const { data: usersData, isLoading, refetch } = useUsers(params);

  const users = usersData?.data || [];
  const meta = usersData?.meta;

  const handleFiltersChange = (newFilters: UserSearchFilters) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to first page when filters change
  };

  const handleResetFilters = () => {
    setFilters(defaultFilters);
    setPagination(defaultPagination);
  };

  const handleUserDeleted = () => {
    refetch();
  };

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  // Calculate statistics
  const totalUsers = meta?.total || users.length;
  const activeUsers = users.filter((u) => u.status === "ACTIVE").length;
  const inactiveUsers = users.filter((u) => u.status === "INACTIVE").length;
  const suspendedUsers = users.filter((u) => u.status === "SUSPENDED").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="mt-2 text-gray-600">
            Manage system users and their permissions
          </p>
        </div>

        <PermissionGuard
          permissions={[PERMISSIONS.USER_CREATE]}
          fallback={null}
        >
          <Link href="/admin/users/create">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          </Link>
        </PermissionGuard>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeUsers}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Inactive Users
            </CardTitle>
            <UserX className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">
              {inactiveUsers}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspended</CardTitle>
            <Clock className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {suspendedUsers}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <UserFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onReset={handleResetFilters}
      />

      {/* Users Table */}
      <UserTable
        users={users}
        isLoading={isLoading}
        onUserDeleted={handleUserDeleted}
      />

      {/* Pagination */}
      {meta && meta.totalPages && meta.totalPages > 1 && (
        <Pagination
          currentPage={meta.page || 1}
          totalPages={meta.totalPages}
          onPageChange={handlePageChange}
          totalItems={meta.total}
          itemsPerPage={pagination.limit}
        />
      )}
    </div>
  );
}
