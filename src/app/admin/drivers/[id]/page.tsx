"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { DriverDetails } from "@/components/drivers/DriverDetails";
import { Button } from "@/components/ui/button";
import { useDriver } from "@/hooks/useDrivers";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft, Edit, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function DriverDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const driverId = params.id as string;

  const { data: driver, isLoading, error } = useDriver(driverId);
  console.log("Driver detail=======================================, ", driver);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading driver details...</span>
        </div>
      </div>
    );
  }

  if (error || !driver) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Driver Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            The driver you&#39;re looking for doesn&#39;t exist or you don&#39;t
            have permission to view it.
          </p>
          <Link href="/admin/drivers">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Drivers
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.DRIVER_READ]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&#39;t have permission to view driver details.
            </p>
            <Link href="/admin/drivers">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Drivers
              </Button>
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/admin/drivers">
              <Button variant="outline" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Driver Details
              </h1>
              <p className="mt-2 text-gray-600">
                View detailed information about Driver #{driver.id.slice(-6)}
              </p>
            </div>
          </div>

          <PermissionGuard
            permissions={[PERMISSIONS.DRIVER_UPDATE]}
            fallback={null}
          >
            <Link href={`/admin/drivers/${driverId}/edit`}>
              <Button>
                <Edit className="mr-2 h-4 w-4" />
                Edit Driver
              </Button>
            </Link>
          </PermissionGuard>
        </div>

        {/* Driver Details */}
        <DriverDetails driver={driver} />
      </div>
    </PermissionGuard>
  );
}
