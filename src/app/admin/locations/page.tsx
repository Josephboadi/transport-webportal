"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { LocationFilters } from "@/components/locations/LocationFilters";
import { LocationTable } from "@/components/locations/LocationTable";
import { Map } from "@/components/maps/Map";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { useLocations } from "@/hooks/useLocations";
import { PERMISSIONS } from "@/lib/permissions";
import { Location } from "@/types/backend";
import { List, Map as MapIcon, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LocationsPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"table" | "map">("table");
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(
    null
  );
  const [pagination, setPagination] = useState({
    page: 1,
    limit: viewMode === "map" ? 50 : 10, // Show more locations on map
  });

  const { data: locationsData, isLoading, refetch } = useLocations(pagination);

  const locations = Array.isArray(locationsData?.data)
    ? locationsData.data
    : [];
  const meta = locationsData?.meta;

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    router.push(`/admin/locations/${location.id}`);
  };

  const handleLocationDeleted = () => {
    refetch();
    setSelectedLocation(null);
  };

  const handleViewModeChange = (mode: "table" | "map") => {
    setViewMode(mode);
    setPagination((prev) => ({
      ...prev,
      page: 1, // Reset to first page when changing view mode
      limit: mode === "map" ? 50 : 10,
    }));
  };

  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Locations</h1>
          <p className="text-gray-600">Manage pickup and dropoff locations</p>
        </div>
        <PermissionGuard permissions={[PERMISSIONS.LOCATION_CREATE]}>
          <Button asChild>
            <Link
              href="/admin/locations/create"
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Location
            </Link>
          </Button>
        </PermissionGuard>
      </div>

      {/* View Toggle */}
      <div className="flex items-center gap-2">
        <Button
          variant={viewMode === "table" ? "default" : "outline"}
          size="sm"
          onClick={() => handleViewModeChange("table")}
          className="flex items-center gap-2"
        >
          <List className="h-4 w-4" />
          Table View
        </Button>
        <Button
          variant={viewMode === "map" ? "default" : "outline"}
          size="sm"
          onClick={() => handleViewModeChange("map")}
          className="flex items-center gap-2"
        >
          <MapIcon className="h-4 w-4" />
          Map View
        </Button>
      </div>

      {/* Filters */}
      <LocationFilters
        filters={{}}
        onFiltersChange={(filters) => {
          // TODO: Implement filtering
          console.log("Filters changed:", filters);
        }}
        onReset={() => {
          // TODO: Reset filters
          console.log("Filters reset");
        }}
      />

      {/* Content */}
      {viewMode === "table" ? (
        <>
          <LocationTable
            locations={locations}
            isLoading={isLoading}
            onLocationDeleted={handleLocationDeleted}
            onLocationSelect={handleLocationSelect}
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
        </>
      ) : (
        <div className="bg-white rounded-lg border p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Locations Map
            </h2>
            <p className="text-sm text-gray-600">
              Click on markers to view location details
            </p>
          </div>
          <div className="aspect-[16/9] rounded-lg overflow-hidden border">
            <Map
              locations={locations}
              center={{ lat: 40.7128, lng: -74.006 }} // Default center
              zoom={10}
              onLocationClick={handleLocationSelect}
              selectedLocationId={selectedLocation?.id}
              style={{ height: "100%", width: "100%" }}
            />
          </div>
          {locations.length === 0 && !isLoading && (
            <div className="text-center py-8 text-gray-500">
              No locations found. Add your first location to see it on the map.
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">
            {locations.filter((l) => l.isActive).length}
          </div>
          <div className="text-sm text-gray-600">Active Locations</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">
            {locations.filter((l) => !l.isActive).length}
          </div>
          <div className="text-sm text-gray-600">Inactive Locations</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">
            {locations.filter((l) => l.locationType === "PICKUP").length}
          </div>
          <div className="text-sm text-gray-600">Pickup Locations</div>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <div className="text-2xl font-bold text-gray-900">
            {locations.filter((l) => l.locationType === "DROPOFF").length}
          </div>
          <div className="text-sm text-gray-600">Dropoff Locations</div>
        </div>
      </div>
    </div>
  );
}
