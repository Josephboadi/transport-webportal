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
  Calendar,
  ChevronDown,
  Clock,
  MapPin,
  MoreHorizontal,
  Users,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCancelTrip, useTrips, useUpdateTripStatus } from "@/hooks/useTrips";
import { Trip, TripStatus } from "@/types/backend";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

export function TripTable() {
  const router = useRouter();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const queryClient = useQueryClient();

  const { data: tripsResponse, isLoading, error } = useTrips();

  const cancelTripMutation = useCancelTrip();
  const updateStatusMutation = useUpdateTripStatus();

  const getStatusBadge = (status: TripStatus) => {
    const variants: Record<
      TripStatus,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      [TripStatus.SCHEDULED]: "default",
      [TripStatus.READY_FOR_BOARDING]: "secondary",
      [TripStatus.BOARDING]: "outline",
      [TripStatus.IN_PROGRESS]: "default",
      [TripStatus.COMPLETED]: "secondary",
      [TripStatus.CANCELLED]: "destructive",
      [TripStatus.DELAYED]: "outline",
    };
    return <Badge variant={variants[status]}>{status.replace("_", " ")}</Badge>;
  };

  const columns: ColumnDef<Trip>[] = [
    {
      accessorKey: "tripCode",
      header: "Trip Code",
      cell: ({ row }) => (
        <div className="font-mono font-medium">{row.getValue("tripCode")}</div>
      ),
    },
    {
      accessorKey: "routeId",
      header: "Route",
      cell: ({ row }) => (
        <div className="flex items-center">
          <MapPin className="h-4 w-4 mr-2 text-gray-500" />
          <span>Route #{String(row.getValue("routeId")).slice(-6)}</span>
        </div>
      ),
    },
    {
      accessorKey: "driverId",
      header: "Driver",
      cell: ({ row }) => {
        const driverId = row.getValue("driverId") as string;
        return (
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-2 text-gray-500" />
            <span>
              {driverId ? `Driver #${driverId.slice(-6)}` : "Not assigned"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "scheduledDate",
      header: "Date",
      cell: ({ row }) => {
        const date = row.getValue("scheduledDate") as Date;
        return (
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-2 text-gray-500" />
            <span>{format(new Date(date), "MMM d, yyyy")}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "departureTime",
      header: "Departure",
      cell: ({ row }) => {
        const time = row.getValue("departureTime") as string;
        return (
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-2 text-gray-500" />
            <span>{time}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as TripStatus;
        return getStatusBadge(status);
      },
    },
    {
      accessorKey: "passengerCount",
      header: "Passengers",
      cell: ({ row }) => {
        const passengerCount = row.getValue("passengerCount") as number;
        const availableSeats = row.original.availableSeats;
        return (
          <div>
            <span className="font-medium">{passengerCount}</span>
            <span className="text-gray-500">
              /{availableSeats + passengerCount}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "availableSeats",
      header: "Available Seats",
      cell: ({ row }) => <div>{row.getValue("availableSeats")}</div>,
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
        const trip = row.original;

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
                onClick={() => navigator.clipboard.writeText(trip.id)}
              >
                Copy trip ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => router.push(`/admin/trips/${trip.id}`)}
              >
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push(`/admin/trips/${trip.id}/edit`)}
              >
                Edit Trip
              </DropdownMenuItem>
              {trip.status !== TripStatus.CANCELLED &&
                trip.status !== TripStatus.COMPLETED && (
                  <DropdownMenuItem
                    onClick={() => {
                      const reason = prompt("Enter cancellation reason:");
                      if (reason) {
                        cancelTripMutation.mutate({ id: trip.id, reason });
                      }
                    }}
                    disabled={cancelTripMutation.isPending}
                    className="text-red-600"
                  >
                    Cancel Trip
                  </DropdownMenuItem>
                )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: tripsResponse?.data || [],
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
    return <div className="flex justify-center p-8">Loading trips...</div>;
  }

  if (error) {
    return (
      <div className="flex justify-center p-8 text-red-600">
        Error loading trips
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter trips..."
          value={
            (table.getColumn("tripCode")?.getFilterValue() as string) ?? ""
          }
          onChange={(event) =>
            table.getColumn("tripCode")?.setFilterValue(event.target.value)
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
