"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useVehicle } from "@/hooks/useVehicles";
import { PERMISSIONS, PERMISSION_GROUPS } from "@/lib/permissions";
import { format } from "date-fns";
import { ArrowLeft, Settings } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

// Extended type for vehicle with drivers
interface VehicleWithDrivers {
  id: string;
  registrationNumber: string;
  make: string;
  model: string;
  year: number;
  capacity: number;
  color?: string;
  insurancePolicyNumber: string;
  insuranceExpiryDate: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  drivers?: Array<{
    id: string;
    userId: string;
    licenseNumber: string;
    licenseExpiryDate: string;
    status: string;
    isActive: boolean;
    totalTrips: number;
    completedTrips: number;
    cancelledTrips: number;
    emergencyContactName: string;
    emergencyContactPhone: string;
    backgroundCheckDate?: string;
    backgroundCheckStatus?: string;
    rating?: number;
    user?: {
      id: string;
      firstName: string;
      lastName: string;
    };
  }>;
}

export default function VehicleDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const vehicleId = params.id as string;

  const { data: vehicle, isLoading, error } = useVehicle(vehicleId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading vehicle details...</div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Vehicle Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            The vehicle you&#39;re looking for doesn&#39;t exist or you
            don&#39;t have permission to view it.
          </p>
          <Link href="/admin/vehicles">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Vehicles
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const vehicleWithDrivers = vehicle as unknown as VehicleWithDrivers;
  const drivers = vehicleWithDrivers.drivers || [];

  return (
    <PermissionGuard
      permissions={[...PERMISSION_GROUPS.VEHICLE_MANAGEMENT]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&apos;t have permission to view vehicle details.
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <PermissionGuard
            permissions={[PERMISSIONS.VEHICLE_UPDATE]}
            fallback={null}
          >
            <Link href={`/admin/vehicles/${vehicleId}/edit`}>
              <Button variant="outline" size="sm">
                <Settings className="mr-2 h-4 w-4" />
                Edit Vehicle
              </Button>
            </Link>
          </PermissionGuard>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {vehicle.make} {vehicle.model}
            </h1>
            <p className="mt-2 text-gray-600">
              Vehicle details and management information
            </p>
          </div>
        </div>

        {/* Vehicle Information Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Vehicle Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Basic vehicle details and specifications
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Registration Number */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Registration Number
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {vehicle.registrationNumber}
                </p>
              </div>

              {/* Make & Model */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Make & Model
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {vehicle.make} {vehicle.model}
                </p>
              </div>

              {/* Year */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">Year</h3>
                <p className="mt-1 text-sm text-gray-600">{vehicle.year}</p>
              </div>

              {/* Capacity */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">Capacity</h3>
                <p className="mt-1 text-sm text-gray-600">
                  {vehicle.capacity} seats
                </p>
              </div>

              {/* Color */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">Color</h3>
                <p className="mt-1 text-sm text-gray-600">
                  {vehicle.color || "Not specified"}
                </p>
              </div>

              {/* Status */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">Status</h3>
                <div className="mt-1">
                  <Badge variant={vehicle.isActive ? "default" : "secondary"}>
                    {vehicle.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Insurance Information Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Insurance Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Insurance policy and expiry details
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Policy Number */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Policy Number
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {vehicle.insurancePolicyNumber}
                </p>
              </div>

              {/* Expiry Date */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Expiry Date
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {format(
                    new Date(vehicle.insuranceExpiryDate),
                    "MMMM d, yyyy"
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Maintenance Information Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Maintenance Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Last and next scheduled maintenance
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Last Maintenance */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Last Maintenance
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {vehicle.lastMaintenanceDate
                    ? format(
                        new Date(vehicle.lastMaintenanceDate),
                        "MMMM d, yyyy"
                      )
                    : "No maintenance recorded"}
                </p>
              </div>

              {/* Next Maintenance */}
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Next Maintenance
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {vehicle.nextMaintenanceDate
                    ? format(
                        new Date(vehicle.nextMaintenanceDate),
                        "MMMM d, yyyy"
                      )
                    : "Not scheduled"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Driver Assignment Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Assigned Drivers
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Drivers currently assigned to this vehicle
            </p>
          </div>
          <div className="p-6">
            {drivers.length > 0 ? (
              <div className="space-y-4">
                {drivers.map((driver) => (
                  <div
                    key={driver.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-gray-600">
                          {driver.user?.firstName?.[0]}
                          {driver.user?.lastName?.[0]}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {driver.user?.firstName} {driver.user?.lastName}
                        </p>
                        <p className="text-sm text-gray-600">
                          License: {driver.licenseNumber}
                        </p>
                        <p className="text-xs text-gray-500">
                          Status: {driver.status}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant={driver.isActive ? "default" : "secondary"}
                      >
                        {driver.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <div className="mt-1 text-xs text-gray-500">
                        {driver.totalTrips} trips
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500">
                No drivers currently assigned to this vehicle
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Link href="/admin/vehicles">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Vehicles
            </Button>
          </Link>
          <PermissionGuard
            permissions={[PERMISSIONS.VEHICLE_UPDATE]}
            fallback={null}
          >
            <Link href={`/admin/vehicles/${vehicleId}/edit`}>
              <Button>
                <Settings className="mr-2 h-4 w-4" />
                Edit Vehicle
              </Button>
            </Link>
          </PermissionGuard>
        </div>
      </div>
    </PermissionGuard>
  );
}
