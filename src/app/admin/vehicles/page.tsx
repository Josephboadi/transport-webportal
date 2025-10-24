"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { VehicleTable } from "@/components/vehicles/VehicleTable";
import { useVehicles } from "@/hooks/useVehicles";
import { PERMISSIONS, PERMISSION_GROUPS } from "@/lib/permissions";
import { Car, Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export default function VehiclesPage() {
  const {
    data: vehiclesResponse,
    isLoading,
    error,
  } = useVehicles({
    limit: 20,
  });

  // Calculate stats
  const vehicles = vehiclesResponse?.data || [];
  const totalVehicles = vehicles.length > 0 ? vehicles.length : 0;
  const activeVehicles =
    vehicles.length > 0 ? vehicles?.filter((v) => v.isActive).length : 0;
  const inactiveVehicles =
    totalVehicles == 0 && activeVehicles == 0
      ? totalVehicles - activeVehicles
      : 0;
  const avgCapacity =
    totalVehicles > 0
      ? Math.round(
          vehicles.reduce(
            (sum: number, v: { capacity: number }) => sum + v.capacity,
            0
          ) / totalVehicles
        )
      : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading vehicles...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-red-600">Error loading vehicles</div>
      </div>
    );
  }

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
              You don&apos;t have permission to view vehicles.
            </p>
          </div>
        </div>
      }
    >
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Vehicles</h2>
          <div className="flex items-center space-x-2">
            <PermissionGuard permission={PERMISSIONS.VEHICLE_CREATE}>
              <Button asChild>
                <Link href="/admin/vehicles/create">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Vehicle
                </Link>
              </Button>
            </PermissionGuard>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Vehicles
              </CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalVehicles}</div>
              <p className="text-xs text-muted-foreground">
                +0% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Vehicles
              </CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeVehicles}</div>
              <p className="text-xs text-muted-foreground">
                +0% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Inactive Vehicles
              </CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{inactiveVehicles}</div>
              <p className="text-xs text-muted-foreground">
                +0% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Avg. Capacity
              </CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgCapacity}</div>
              <p className="text-xs text-muted-foreground">seats per vehicle</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Vehicle Management</CardTitle>
            <CardDescription>
              Manage your vehicle fleet, including maintenance schedules and
              assignments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div>Loading vehicles...</div>}>
              <VehicleTable />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </PermissionGuard>
  );
}
