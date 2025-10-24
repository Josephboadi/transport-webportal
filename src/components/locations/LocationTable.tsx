"use client";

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
import { useDeleteLocation } from "@/hooks/useLocations";
import { PERMISSIONS } from "@/lib/permissions";
import { Location, LocationType } from "@/types/backend";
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
  MapPin,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";

interface LocationTableProps {
  locations: Location[];
  isLoading?: boolean;
  onLocationDeleted?: () => void;
  onLocationSelect?: (location: Location) => void;
}

export function LocationTable({
  locations,
  isLoading,
  onLocationDeleted,
  onLocationSelect,
}: LocationTableProps) {
  const router = useRouter();
  const { checkPermission } = usePermissionCheck();
  const queryClient = useQueryClient();
  const deleteLocation = useDeleteLocation();

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const deleteLocationMutation = useMutation({
    mutationFn: async (locationId: string) => {
      const result = await deleteLocation.mutateAsync(locationId);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["locations"] });
      toast.success("Location deleted successfully");
      onLocationDeleted?.();
    },
    onError: (error) => {
      toast.error("Failed to delete location");
      console.error("Delete location error:", error);
    },
  });

  const getLocationTypeBadge = (locationType: LocationType) => {
    const variants: Record<
      LocationType,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      [LocationType.PICKUP]: "default",
      [LocationType.DROPOFF]: "secondary",
      [LocationType.BOTH]: "destructive",
    };
    return <Badge variant={variants[locationType]}>{locationType}</Badge>;
  };

  const getStatusBadge = (isActive: boolean) => {
    return (
      <Badge variant={isActive ? "default" : "secondary"}>
        {isActive ? "Active" : "Inactive"}
      </Badge>
    );
  };

  const columns: ColumnDef<Location>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const location = row.original;
        return <div className="font-medium">{location.name}</div>;
      },
    },
    {
      accessorKey: "address",
      header: "Address",
      cell: ({ row }) => {
        const address = row.getValue("address") as string;
        return (
          <div className="max-w-xs truncate" title={address}>
            {address}
          </div>
        );
      },
    },
    {
      accessorKey: "locationType",
      header: "Type",
      cell: ({ row }) => {
        const locationType = row.getValue("locationType") as LocationType;
        return getLocationTypeBadge(locationType);
      },
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => {
        const isActive = row.getValue("isActive") as boolean;
        return getStatusBadge(isActive);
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
        const location = row.original;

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
                onClick={() => navigator.clipboard.writeText(location.id)}
              >
                Copy location ID
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <PermissionGuard
                permissions={[PERMISSIONS.LOCATION_READ]}
                fallback={null}
              >
                <DropdownMenuItem
                  onClick={() => router.push(`/admin/locations/${location.id}`)}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
              </PermissionGuard>

              {onLocationSelect && (
                <DropdownMenuItem onClick={() => onLocationSelect(location)}>
                  <MapPin className="mr-2 h-4 w-4" />
                  Show on Map
                </DropdownMenuItem>
              )}

              <PermissionGuard
                permissions={[PERMISSIONS.LOCATION_UPDATE]}
                fallback={
                  <DropdownMenuItem disabled>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit (No Permission)
                  </DropdownMenuItem>
                }
              >
                <DropdownMenuItem
                  onClick={() =>
                    router.push(`/admin/locations/${location.id}/edit`)
                  }
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGuard>

              <DropdownMenuSeparator />
              <PermissionGuard
                permissions={[PERMISSIONS.LOCATION_DELETE]}
                fallback={
                  <DropdownMenuItem disabled>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete (No Permission)
                  </DropdownMenuItem>
                }
              >
                <DropdownMenuItem
                  onClick={() => {
                    if (
                      confirm("Are you sure you want to delete this location?")
                    ) {
                      deleteLocationMutation.mutate(location.id);
                    }
                  }}
                  disabled={deleteLocationMutation.isPending}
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
    data: locations,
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
    return <div className="flex justify-center p-8">Loading locations...</div>;
  }

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter locations..."
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("name")?.setFilterValue(event.target.value)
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
