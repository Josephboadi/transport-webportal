"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { DriverForm } from "@/components/drivers/DriverForm";
import { Button } from "@/components/ui/button";
import { useDriver } from "@/hooks/useDrivers";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function EditDriverPage() {
  const params = useParams();
  const router = useRouter();
  const driverId = params.id as string;

  const { data: driver, isLoading, error } = useDriver(driverId);

  const handleSuccess = () => {
    router.push(`/admin/drivers/${driverId}`);
  };

  const handleCancel = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading driver...</span>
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
            The driver you're trying to edit doesn't exist or you don't have
            permission to edit it.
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
      permissions={[PERMISSIONS.DRIVER_UPDATE]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don't have permission to edit drivers.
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
        <div className="flex items-center space-x-4">
          <Link href={`/admin/drivers/${driverId}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Driver</h1>
            <p className="mt-2 text-gray-600">
              Update information for Driver #{driver.id.slice(-6)}
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Driver Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Modify the driver details below. Changes will be saved
              immediately.
            </p>
          </div>
          <div className="p-6">
            <DriverForm
              driver={driver}
              onSuccess={handleSuccess}
              onCancel={handleCancel}
            />
          </div>
        </div>
      </div>
    </PermissionGuard>
  );
}
