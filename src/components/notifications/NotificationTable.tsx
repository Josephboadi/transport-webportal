"use client";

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
import {
  Bell,
  CheckCircle,
  ChevronDown,
  Mail,
  MoreHorizontal,
  Send,
  XCircle,
} from "lucide-react";
import * as React from "react";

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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useDeleteNotification,
  useMarkAsRead,
  useNotifications,
  useSendBulkNotification,
} from "@/hooks/useNotifications";
import { format } from "date-fns";
import { toast } from "sonner";

// Import the Notification type from the API
type Notification = {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt?: Date;
};

export function NotificationTable() {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const { data: notificationsResponse, isLoading, error } = useNotifications();

  const markAsReadMutation = useMarkAsRead({
    onSuccess: () => {
      toast.success("Notification marked as read");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to mark notification as read");
    },
  });

  const deleteNotificationMutation = useDeleteNotification({
    onSuccess: () => {
      toast.success("Notification deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete notification");
    },
  });

  const sendBulkNotificationMutation = useSendBulkNotification({
    onSuccess: () => {
      toast.success("Bulk notification sent successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send bulk notification");
    },
  });

  const getTypeBadge = (type: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      INFO: "default",
      SUCCESS: "secondary",
      WARNING: "outline",
      ERROR: "destructive",
      BOOKING: "default",
      PAYMENT: "secondary",
      TRIP: "outline",
      SYSTEM: "destructive",
    };
    return (
      <Badge variant={variants[type] || "outline"}>{type.toLowerCase()}</Badge>
    );
  };

  const columns: ColumnDef<Notification>[] = [
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("title")}</div>
      ),
    },
    {
      accessorKey: "message",
      header: "Message",
      cell: ({ row }) => (
        <div className="max-w-md truncate">{row.getValue("message")}</div>
      ),
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.getValue("type") as string;
        return getTypeBadge(type);
      },
    },
    {
      accessorKey: "userId",
      header: "User",
      cell: ({ row }) => {
        const userId = row.getValue("userId") as string;
        return (
          <div className="flex items-center">
            <Mail className="h-4 w-4 mr-2 text-gray-500" />
            <span>{userId ? `User #${userId.slice(-6)}` : "Global"}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "isRead",
      header: "Read",
      cell: ({ row }) => {
        const isRead = row.getValue("isRead") as boolean;
        return (
          <Switch
            checked={isRead}
            onCheckedChange={(checked: boolean) => {
              if (!checked && isRead) {
                markAsReadMutation.mutate(row.original.id);
              }
            }}
            disabled={isRead || markAsReadMutation.isPending}
          />
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => {
        const date = row.getValue("createdAt") as Date;
        return (
          <div className="flex items-center">
            <Bell className="h-4 w-4 mr-2 text-gray-500" />
            <span>{format(new Date(date), "MMM d, yyyy HH:mm")}</span>
          </div>
        );
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const notification = row.original;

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
                onClick={() => navigator.clipboard.writeText(notification.id)}
              >
                Copy notification ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {!notification.isRead && (
                <DropdownMenuItem
                  onClick={() => markAsReadMutation.mutate(notification.id)}
                  disabled={markAsReadMutation.isPending}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark as Read
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() =>
                  deleteNotificationMutation.mutate(notification.id)
                }
                disabled={deleteNotificationMutation.isPending}
                className="text-red-600"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: notificationsResponse?.data || [],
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

  const handleSendBulkNotification = () => {
    const title = prompt("Enter notification title:");
    const message = prompt("Enter notification message:");
    const type =
      prompt("Enter notification type (INFO/SUCCESS/WARNING/ERROR):") || "INFO";
    const isGlobal = confirm("Send to all users?");

    if (title && message) {
      sendBulkNotificationMutation.mutate({
        title,
        message,
        type: type.toUpperCase(),
        isGlobal,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">Loading notifications...</div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center p-8 text-red-600">
        Error loading notifications
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter notifications..."
          value={(table.getColumn("title")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("title")?.setFilterValue(event.target.value)
          }
          className="max-w-sm"
        />
        <div className="flex items-center space-x-2 ml-auto">
          <Button
            variant="outline"
            onClick={handleSendBulkNotification}
            disabled={sendBulkNotificationMutation.isPending}
          >
            <Send className="h-4 w-4 mr-2" />
            Send Bulk
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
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
