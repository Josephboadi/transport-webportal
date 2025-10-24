"use client";

import { UserSearchFilters } from "@/actions/users";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserStatus, UserType } from "@/types/backend";
import { Filter, Search, X } from "lucide-react";
import { useState } from "react";

interface UserFiltersProps {
  filters: UserSearchFilters;
  onFiltersChange: (filters: UserSearchFilters) => void;
  onReset: () => void;
}

export function UserFilters({
  filters,
  onFiltersChange,
  onReset,
}: UserFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleFilterChange = (
    key: keyof UserSearchFilters,
    value: string | boolean | Date | undefined
  ) => {
    const newFilters = { ...filters };

    if (value === "" || value === undefined) {
      delete newFilters[key];
    } else {
      (
        newFilters as Record<
          keyof UserSearchFilters,
          string | boolean | Date | undefined
        >
      )[key] = value;
    }

    onFiltersChange(newFilters);
  };

  const hasActiveFilters = Object.keys(filters).length > 0;

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search by name, email..."
            value={filters.search || ""}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className="pl-10"
          />
        </div>

        <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
          <CollapsibleTrigger asChild>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                  {Object.keys(filters).length}
                </span>
              )}
            </Button>
          </CollapsibleTrigger>

          <CollapsibleContent className="space-y-4 mt-4 p-4 border rounded-lg bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Status Filter */}
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={filters.status || ""}
                  onValueChange={(value) => handleFilterChange("status", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value={UserStatus.ACTIVE}>Active</SelectItem>
                    <SelectItem value={UserStatus.INACTIVE}>
                      Inactive
                    </SelectItem>
                    <SelectItem value={UserStatus.SUSPENDED}>
                      Suspended
                    </SelectItem>
                    <SelectItem value={UserStatus.PENDING_VERIFICATION}>
                      Pending Verification
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* User Type Filter */}
              <div className="space-y-2">
                <Label htmlFor="userType">User Type</Label>
                <Select
                  value={filters.userType || ""}
                  onValueChange={(value) =>
                    handleFilterChange("userType", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value={UserType.ADMIN}>Admin</SelectItem>
                    <SelectItem value={UserType.DRIVER}>Driver</SelectItem>
                    <SelectItem value={UserType.PASSENGER}>
                      Passenger
                    </SelectItem>
                    <SelectItem value={UserType.SYSTEM}>System</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Email Verified Filter */}
              <div className="space-y-2">
                <Label htmlFor="emailVerified">Email Verified</Label>
                <Select
                  value={filters.emailVerified?.toString() || ""}
                  onValueChange={(value) =>
                    handleFilterChange(
                      "emailVerified",
                      value === "" ? undefined : value === "true"
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="true">Verified</SelectItem>
                    <SelectItem value="false">Not Verified</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Phone Verified Filter */}
              <div className="space-y-2">
                <Label htmlFor="phoneVerified">Phone Verified</Label>
                <Select
                  value={filters.phoneVerified?.toString() || ""}
                  onValueChange={(value) =>
                    handleFilterChange(
                      "phoneVerified",
                      value === "" ? undefined : value === "true"
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="true">Verified</SelectItem>
                    <SelectItem value="false">Not Verified</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Date Range Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dateFrom">Created From</Label>
                <Input
                  id="dateFrom"
                  type="date"
                  value={
                    filters.dateFrom
                      ? new Date(filters.dateFrom).toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    handleFilterChange(
                      "dateFrom",
                      e.target.value ? new Date(e.target.value) : undefined
                    )
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateTo">Created To</Label>
                <Input
                  id="dateTo"
                  type="date"
                  value={
                    filters.dateTo
                      ? new Date(filters.dateTo).toISOString().split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    handleFilterChange(
                      "dateTo",
                      e.target.value ? new Date(e.target.value) : undefined
                    )
                  }
                />
              </div>
            </div>

            {/* Reset Button */}
            {hasActiveFilters && (
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onReset}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
}
