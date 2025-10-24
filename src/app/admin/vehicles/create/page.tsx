"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Button } from "@/components/ui/button";
import { VehicleForm } from "@/components/vehicles/VehicleForm";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CreateVehiclePage() {
  const router = useRouter();

  const handleSuccess = () => {
    router.push("/admin/vehicles");
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.VEHICLE_CREATE]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&#39;t have permission to create vehicles.
            </p>
            <Link href="/admin/vehicles">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Vehicles
              </Button>
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Link href="/admin/vehicles">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Create New Vehicle
            </h1>
            <p className="mt-2 text-gray-600">
              Add a new vehicle to your fleet with registration details,
              specifications, and insurance information.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Vehicle Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Fill in the details below to create a new vehicle.
            </p>
          </div>
          <div className="p-6">
            <VehicleForm onSuccess={handleSuccess} onCancel={handleCancel} />
          </div>
        </div>
      </div>
    </PermissionGuard>
  );
}
