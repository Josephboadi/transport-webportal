"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Driver } from "@/types/backend";
import {
  Calendar,
  Car,
  Clock,
  MapPin,
  Settings,
  Star,
  TrendingUp,
  User,
} from "lucide-react";

interface DriverDetailsProps {
  driver: Driver;
}

export function DriverDetails({ driver }: DriverDetailsProps) {
  const getStatusColor = (isActive: boolean) => {
    return isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
  };

  const getDriverStatusBadge = (status: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      AVAILABLE: "default",
      ON_TRIP: "secondary",
      OFF_DUTY: "outline",
      SUSPENDED: "destructive",
    };
    return (
      <Badge variant={variants[status] || "outline"}>
        {status.replace("_", " ")}
      </Badge>
    );
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <User className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-2xl">
                  Driver #{driver.id.slice(-6)}
                </CardTitle>
                <p className="text-gray-600">User ID: {driver.userId}</p>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge className={getStatusColor(driver.isActive)}>
                    {driver.isActive ? "Active" : "Inactive"}
                  </Badge>
                  {getDriverStatusBadge(driver.status)}
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <User className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  License Number
                </p>
                <p className="text-sm">{driver.licenseNumber}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Star className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">Rating</p>
                <p className="text-sm">
                  {driver.rating
                    ? `${driver.rating.toFixed(1)} ★`
                    : "Not rated"}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <MapPin className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Current Location
                </p>
                <p className="text-sm">Not available</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Clock className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">Last Active</p>
                <p className="text-sm">Not available</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="mr-2 h-5 w-5" />
            Performance Statistics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <TrendingUp className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">Total Trips</p>
                <p className="text-sm">{driver.totalTrips || 0}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <TrendingUp className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Completed Trips
                </p>
                <p className="text-sm">{driver.completedTrips || 0}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <TrendingUp className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Cancelled Trips
                </p>
                <p className="text-sm">{driver.cancelledTrips || 0}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Star className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Average Rating
                </p>
                <p className="text-sm">
                  {driver.rating
                    ? `${driver.rating.toFixed(1)} / 5.0`
                    : "Not rated"}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vehicle Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Car className="mr-2 h-5 w-5" />
            Vehicle Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {driver.vehicleId ? (
            <div className="flex items-center space-x-3">
              <Car className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Assigned Vehicle
                </p>
                <p className="text-sm">Vehicle #{driver.vehicleId.slice(-6)}</p>
              </div>
            </div>
          ) : (
            <div className="text-gray-500">
              <p>No vehicle assigned to this driver</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Document Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            Document Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">
                License Number
              </p>
              <p className="text-sm">{driver.licenseNumber}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">
                License Expiry Date
              </p>
              <p className="text-sm">{formatDate(driver.licenseExpiryDate)}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">
                Background Check Status
              </p>
              <p className="text-sm">
                {driver.backgroundCheckStatus || "Not checked"}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">
                Background Check Date
              </p>
              <p className="text-sm">
                {driver.backgroundCheckDate
                  ? formatDate(driver.backgroundCheckDate)
                  : "Not checked"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contact */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            Emergency Contact
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Emergency Contact Name
              </p>
              <p className="text-sm">{driver.emergencyContactName}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">
                Emergency Contact Phone
              </p>
              <p className="text-sm">{driver.emergencyContactPhone}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="mr-2 h-5 w-5" />
            Account Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Created At</p>
              <p className="text-sm">{formatDate(driver.createdAt)}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Last Updated</p>
              <p className="text-sm">{formatDate(driver.updatedAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
