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
import { Car, ChevronDown, MoreHorizontal, User } from "lucide-react";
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
  useAssignVehicle,
  useDeleteDriver,
  useDrivers,
  useToggleDriverStatus,
} from "@/hooks/useDrivers";
import { Driver, DriverStatus } from "@/types/backend";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function DriverTable() {
  const router = useRouter();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const { data: driversResponse, isLoading, error } = useDrivers();

  const toggleStatusMutation = useToggleDriverStatus({
    onSuccess: () => {
      toast.success("Driver status updated successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to toggle driver status");
    },
  });

  const assignVehicleMutation = useAssignVehicle({
    onSuccess: () => {
      toast.success("Vehicle assigned successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to assign vehicle");
    },
  });

  const deleteDriverMutation = useDeleteDriver({
    onSuccess: () => {
      toast.success("Driver deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete driver");
    },
  });

  const getStatusBadge = (status: DriverStatus) => {
    const variants: Record<
      DriverStatus,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      [DriverStatus.AVAILABLE]: "default",
      [DriverStatus.ON_TRIP]: "secondary",
      [DriverStatus.OFF_DUTY]: "outline",
      [DriverStatus.SUSPENDED]: "destructive",
    };
    return <Badge variant={variants[status]}>{status.replace("_", " ")}</Badge>;
  };

  const columns: ColumnDef<Driver>[] = [
    {
      accessorKey: "user",
      header: "Driver",
      cell: ({ row }) => {
        const driver = row.original;
        return (
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
              <User className="h-4 w-4 text-gray-600" />
            </div>
            <div>
              <div className="font-medium">Driver #{driver.id.slice(-6)}</div>
              <div className="text-sm text-gray-500">{driver.userId}</div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "licenseNumber",
      header: "License",
      cell: ({ row }) => (
        <div className="font-mono">{row.getValue("licenseNumber")}</div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as DriverStatus;
        return getStatusBadge(status);
      },
    },
    {
      accessorKey: "rating",
      header: "Rating",
      cell: ({ row }) => {
        const rating = row.getValue("rating") as number;
        return (
          <div className="flex items-center">
            <span className="font-medium">{rating?.toFixed(1) || "N/A"}</span>
            {rating && <span className="text-yellow-500 ml-1">★</span>}
          </div>
        );
      },
    },
    {
      accessorKey: "totalTrips",
      header: "Total Trips",
      cell: ({ row }) => <div>{row.getValue("totalTrips")}</div>,
    },
    {
      accessorKey: "completedTrips",
      header: "Completed",
      cell: ({ row }) => <div>{row.getValue("completedTrips")}</div>,
    },
    {
      accessorKey: "vehicleId",
      header: "Vehicle",
      cell: ({ row }) => {
        const vehicleId = row.getValue("vehicleId") as string;
        return (
          <div className="flex items-center space-x-2">
            <Car className="h-4 w-4 text-gray-500" />
            <span>
              {vehicleId ? `Vehicle #${vehicleId.slice(-6)}` : "Not assigned"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "isActive",
      header: "Active",
      cell: ({ row }) => {
        const isActive = row.getValue("isActive") as boolean;
        return (
          <Switch
            checked={isActive}
            onCheckedChange={(checked: boolean) =>
              toggleStatusMutation.mutate({
                id: row.original.id,
                isActive: checked,
              })
            }
            disabled={toggleStatusMutation.isPending}
          />
        );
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
        const driver = row.original;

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
                onClick={() => navigator.clipboard.writeText(driver.id)}
              >
                Copy driver ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {/* <DropdownMenuItem
                onClick={() =>
                  toggleStatusMutation.mutate({
                    id: driver.id,
                    isActive: !driver.isActive,
                  })
                }
                disabled={toggleStatusMutation.isPending}
              >
                {driver.isActive ? "Deactivate" : "Activate"} Driver
              </DropdownMenuItem> */}
              <DropdownMenuItem
                onClick={() => {
                  const vehicleId = prompt("Enter vehicle ID to assign:");
                  if (vehicleId) {
                    assignVehicleMutation.mutate({
                      driverId: driver.id,
                      vehicleId,
                    });
                  }
                }}
                disabled={assignVehicleMutation.isPending}
              >
                Assign Vehicle
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`/admin/drivers/${driver.userId}`)}
              >
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  router.push(`/admin/drivers/${driver.userId}/edit`)
                }
              >
                Edit Driver
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  if (
                    confirm(
                      `Are you sure you want to delete driver #${driver.id.slice(
                        -6
                      )}?`
                    )
                  ) {
                    deleteDriverMutation.mutate(driver.id);
                  }
                }}
                disabled={deleteDriverMutation.isPending}
                className="text-red-600"
              >
                Delete Driver
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: driversResponse?.data || [],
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
    return <div className="flex justify-center p-8">Loading drivers...</div>;
  }

  if (error) {
    return (
      <div className="flex justify-center p-8 text-red-600">
        Error loading drivers
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter drivers..."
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
