"use client";

import { LocationSearchFilters } from "@/actions/locations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, Search, X } from "lucide-react";
import { useState } from "react";

interface LocationFiltersProps {
  filters: LocationSearchFilters;
  onFiltersChange: (filters: LocationSearchFilters) => void;
  onReset: () => void;
}

export function LocationFilters({
  filters,
  onFiltersChange,
  onReset,
}: LocationFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleFilterChange = (
    key: keyof LocationSearchFilters,
    value: string | boolean | number | undefined
  ) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  const hasActiveFilters =
    filters.search ||
    filters.locationType ||
    filters.isActive !== undefined ||
    filters.latitude ||
    filters.longitude ||
    filters.radius ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <div className="bg-white border rounded-lg p-4 space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search locations by name or address..."
            value={filters.search || ""}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5">
              Active
            </span>
          )}
        </Button>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            onClick={onReset}
            className="flex items-center gap-2"
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t">
          {/* Location Type Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Location Type
            </label>
            <Select
              value={filters.locationType || ""}
              onValueChange={(value) =>
                handleFilterChange("locationType", value || undefined)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="PICKUP">Pickup Only</SelectItem>
                <SelectItem value="DROPOFF">Dropoff Only</SelectItem>
                <SelectItem value="BOTH">Pickup & Dropoff</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Status</label>
            <Select
              value={
                filters.isActive === undefined
                  ? ""
                  : filters.isActive.toString()
              }
              onValueChange={(value) =>
                handleFilterChange(
                  "isActive",
                  value === "" ? undefined : value === "true"
                )
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="true">Active</SelectItem>
                <SelectItem value="false">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date From */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Created From
            </label>
            <Input
              type="date"
              value={filters.dateFrom || ""}
              onChange={(e) =>
                handleFilterChange("dateFrom", e.target.value || undefined)
              }
            />
          </div>

          {/* Date To */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Created To
            </label>
            <Input
              type="date"
              value={filters.dateTo || ""}
              onChange={(e) =>
                handleFilterChange("dateTo", e.target.value || undefined)
              }
            />
          </div>

          {/* Location-based filters (for future use) */}
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-gray-700">
              Nearby Location (Optional)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <Input
                type="number"
                step="any"
                placeholder="Latitude"
                value={filters.latitude || ""}
                onChange={(e) =>
                  handleFilterChange(
                    "latitude",
                    e.target.value ? parseFloat(e.target.value) : undefined
                  )
                }
              />
              <Input
                type="number"
                step="any"
                placeholder="Longitude"
                value={filters.longitude || ""}
                onChange={(e) =>
                  handleFilterChange(
                    "longitude",
                    e.target.value ? parseFloat(e.target.value) : undefined
                  )
                }
              />
              <Input
                type="number"
                placeholder="Radius (km)"
                value={filters.radius || ""}
                onChange={(e) =>
                  handleFilterChange(
                    "radius",
                    e.target.value ? parseFloat(e.target.value) : undefined
                  )
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
