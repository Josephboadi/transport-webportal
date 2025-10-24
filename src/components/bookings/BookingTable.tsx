"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
// import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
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
import { useBookings } from "@/hooks/useBookings";
import { Booking, BookingStatus, PaymentStatus } from "@/types/backend";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { format } from "date-fns";
import {
  ArrowUpDown,
  Check,
  CreditCard,
  Edit,
  Eye,
  MoreHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Checkbox } from "../ui/checkbox";

const statusColors: Record<BookingStatus, string> = {
  CONFIRMED: "default",
  BOARDED: "secondary",
  COMPLETED: "default",
  CANCELLED: "destructive",
  NO_SHOW: "destructive",
};

const paymentStatusColors: Record<PaymentStatus, string> = {
  PENDING: "secondary",
  COMPLETED: "default",
  FAILED: "destructive",
  REFUNDED: "outline",
  PARTIALLY_REFUNDED: "outline",
};

export function BookingTable() {
  const [globalFilter, setGlobalFilter] = useState("");
  const {
    data: bookingsResponse,
    isLoading,
    error,
  } = useBookings({
    limit: 100,
  });

  const bookings = bookingsResponse?.data || [];

  const columns: ColumnDef<Booking>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value: boolean) =>
            table.toggleAllPageRowsSelected(!!value)
          }
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value: boolean) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "verificationCode",
      header: "Booking Code",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("verificationCode")}</div>
      ),
    },
    {
      accessorKey: "user",
      header: "Passenger",
      cell: ({ row }) => {
        const user = row.getValue("user") as {
          firstName?: string;
          lastName?: string;
          email?: string;
        };
        return (
          <div>
            <div className="font-medium">
              {user?.firstName} {user?.lastName}
            </div>
            <div className="text-sm text-muted-foreground">{user?.email}</div>
          </div>
        );
      },
    },
    {
      accessorKey: "trip",
      header: "Trip",
      cell: ({ row }) => {
        const trip = row.getValue("trip") as {
          route?: { routeName?: string; routeCode?: string };
          scheduledDate?: string;
          departureTime?: string;
        };
        return (
          <div>
            <div className="font-medium">
              {trip?.route?.routeName} ({trip?.route?.routeCode})
            </div>
            <div className="text-sm text-muted-foreground">
              {trip?.scheduledDate
                ? format(new Date(trip.scheduledDate), "MMM d, yyyy")
                : "N/A"}{" "}
              - {trip?.departureTime || "N/A"}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "pickupLocation",
      header: "Pickup",
      cell: ({ row }) => {
        const location = row.getValue("pickupLocation") as {
          name?: string;
          address?: string;
        };
        return (
          <div>
            <div className="font-medium">{location?.name}</div>
            <div className="text-sm text-muted-foreground">
              {location?.address}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "dropoffLocation",
      header: "Dropoff",
      cell: ({ row }) => {
        const location = row.getValue("dropoffLocation") as {
          name?: string;
          address?: string;
        };
        return (
          <div>
            <div className="font-medium">{location?.name}</div>
            <div className="text-sm text-muted-foreground">
              {location?.address}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "price",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Price
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("price"));
        const formatted = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(amount);
        return <div className="font-medium">{formatted}</div>;
      },
    },
    {
      accessorKey: "bookingStatus",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("bookingStatus") as BookingStatus;
        return (
          <Badge
            variant={
              statusColors[status] as
                | "default"
                | "secondary"
                | "destructive"
                | "outline"
            }
          >
            {status.replace("_", " ")}
          </Badge>
        );
      },
    },
    {
      accessorKey: "paymentStatus",
      header: "Payment",
      cell: ({ row }) => {
        const status = row.getValue("paymentStatus") as PaymentStatus;
        return (
          <Badge
            variant={
              paymentStatusColors[status] as
                | "default"
                | "secondary"
                | "destructive"
                | "outline"
            }
          >
            {status.replace("_", " ")}
          </Badge>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Booked
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const date = row.getValue("createdAt") as string;
        return (
          <div className="text-sm">{format(new Date(date), "MMM d, yyyy")}</div>
        );
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const booking = row.original;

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
              <DropdownMenuItem asChild>
                <Link href={`/admin/bookings/${booking.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  View details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/admin/bookings/${booking.id}/edit`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit booking
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {booking.bookingStatus === "CONFIRMED" && (
                <DropdownMenuItem>
                  <Check className="mr-2 h-4 w-4" />
                  Confirm booking
                </DropdownMenuItem>
              )}
              {booking.bookingStatus !== "CANCELLED" &&
                booking.bookingStatus !== "COMPLETED" && (
                  <DropdownMenuItem>
                    <X className="mr-2 h-4 w-4" />
                    Cancel booking
                  </DropdownMenuItem>
                )}
              {booking.paymentStatus === "PENDING" && (
                <DropdownMenuItem>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Update payment
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: bookings,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    state: {
      globalFilter,
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading bookings...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">Error loading bookings</div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter bookings..."
          value={globalFilter ?? ""}
          onChange={(event) => setGlobalFilter(String(event.target.value))}
          className="max-w-sm"
        />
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
