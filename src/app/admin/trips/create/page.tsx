"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { TripForm } from "@/components/trips/TripForm";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CreateTripPage() {
  const router = useRouter();

  const handleSuccess = () => {
    router.push("/admin/trips");
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.TRIP_CREATE]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&#39;t have permission to create trips.
            </p>
            <Link href="/admin/trips">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Trips
              </Button>
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Link href="/admin/trips">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Create New Trip
            </h1>
            <p className="mt-2 text-gray-600">
              Schedule a new trip for the transport system with route, vehicle,
              and driver assignments.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Trip Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Fill in the details below to create a new trip.
            </p>
          </div>
          <div className="p-6">
            <TripForm onSuccess={handleSuccess} onCancel={handleCancel} />
          </div>
        </div>
      </div>
    </PermissionGuard>
  );
}
