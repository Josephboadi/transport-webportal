"use client";

import { resetUserPassword } from "@/actions/users";
import {
  PermissionGuard,
  usePermissionCheck,
} from "@/components/auth/PermissionGuard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDeleteUser } from "@/hooks/useUsers";
import { PERMISSIONS } from "@/lib/permissions";
import { User, UserStatus, UserType } from "@/types/backend";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { format } from "date-fns";
import {
  ChevronDown,
  Edit,
  Eye,
  Key,
  MoreHorizontal,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

interface UserTableProps {
  users: User[];
  isLoading?: boolean;
  onUserDeleted?: () => void;
}

export function UserTable({ users, isLoading, onUserDeleted }: UserTableProps) {
  const router = useRouter();
  const { checkPermission } = usePermissionCheck();
  const queryClient = useQueryClient();
  const deleteUser = useDeleteUser();

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const result = await deleteUser.mutateAsync(userId);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("User deleted successfully");
      onUserDeleted?.();
    },
    onError: (error) => {
      toast.error("Failed to delete user");
      console.error("Delete user error:", error);
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async ({
      userId,
      generateTemporary,
    }: {
      userId: string;
      generateTemporary: boolean;
    }) => {
      const result = await resetUserPassword(userId, { generateTemporary });
      return result;
    },
    onSuccess: (data) => {
      if (data.success && data.data?.temporaryPassword) {
        toast.success(
          `Password reset successful! Temporary password: ${data.data.temporaryPassword}`
        );
      } else {
        toast.success("Password reset successful!");
      }
    },
    onError: (error) => {
      toast.error("Failed to reset password");
      console.error("Reset password error:", error);
    },
  });

  const getStatusBadge = (status: UserStatus) => {
    const variants: Record<
      UserStatus,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      [UserStatus.ACTIVE]: "default",
      [UserStatus.INACTIVE]: "secondary",
      [UserStatus.SUSPENDED]: "destructive",
      [UserStatus.PENDING_VERIFICATION]: "outline",
    };
    return <Badge variant={variants[status]}>{status.replace("_", " ")}</Badge>;
  };

  const getUserTypeBadge = (userType: UserType) => {
    const variants: Record<
      UserType,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      [UserType.ADMIN]: "destructive",
      [UserType.DRIVER]: "default",
      [UserType.PASSENGER]: "secondary",
      [UserType.SYSTEM]: "outline",
    };
    return <Badge variant={variants[userType]}>{userType}</Badge>;
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "user",
      header: "User",
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
              <UserIcon className="h-4 w-4 text-gray-600" />
            </div>
            <div>
              <div className="font-medium">
                {user.firstName} {user.lastName}
              </div>
              <div className="text-sm text-gray-500">{user.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "userType",
      header: "Type",
      cell: ({ row }) => {
        const userType = row.getValue("userType") as UserType;
        return getUserTypeBadge(userType);
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as UserStatus;
        return getStatusBadge(status);
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => {
        const date = row.getValue("createdAt") as Date;
        return <div>{format(new Date(date), "MMM d, yyyy")}</div>;
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const user = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(user.id)}
              >
                Copy user ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <PermissionGuard
                permissions={[PERMISSIONS.USER_READ]}
                fallback={null}
              >
                <DropdownMenuItem
                  onClick={() => router.push(`/admin/users/${user.id}`)}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
              </PermissionGuard>

              <PermissionGuard
                permissions={[PERMISSIONS.USER_UPDATE]}
                fallback={
                  <DropdownMenuItem disabled>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit (No Permission)
                  </DropdownMenuItem>
                }
              >
                <DropdownMenuItem
                  onClick={() => router.push(`/admin/users/${user.id}/edit`)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>

              <PermissionGuard
                permissions={[PERMISSIONS.USER_UPDATE]}
                fallback={
                  <DropdownMenuItem disabled>
                    <Key className="mr-2 h-4 w-4" />
                    Reset Password (No Permission)
                  </DropdownMenuItem>
                }
              >
                <DropdownMenuItem
                  onClick={() =>
                    resetPasswordMutation.mutate({
                      userId: user.id,
                      generateTemporary: true,
                    })
                  }
                  disabled={resetPasswordMutation.isPending}
                >
                  <Key className="mr-2 h-4 w-4" />
                  Reset Password
                </DropdownMenuItem>
              </PermissionGuard>

              <DropdownMenuSeparator />
              <PermissionGuard
                permissions={[PERMISSIONS.USER_DELETE]}
                fallback={
                  <DropdownMenuItem disabled>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete (No Permission)
                  </DropdownMenuItem>
                }
              >
                <DropdownMenuItem
                  onClick={() => {
                    if (confirm("Are you sure you want to delete this user?")) {
                      deleteUserMutation.mutate(user.id);
                    }
                  }}
                  disabled={deleteUserMutation.isPending}
                  className="text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </PermissionGuard>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: users,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading users...</div>;
  }

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter users..."
          value={(table.getColumn("user")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("user")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto">
              Columns <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
