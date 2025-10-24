"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { LocationDetails } from "@/components/locations/LocationDetails";
import { Button } from "@/components/ui/button";
import { useLocation } from "@/hooks/useLocations";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft, Edit } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function LocationDetailPage() {
  const params = useParams();
  const locationId = params.id as string;

  const { data: location, isLoading, error } = useLocation(locationId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading location...</div>
      </div>
    );
  }

  if (error || !location) {
    return (
      <div className="text-center py-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Location Not Found
        </h2>
        <p className="text-gray-600 mb-4">
          The location you&apos;re looking for doesn&apos;t exist or you
          don&apos;t have permission to view it.
        </p>
        <Button asChild>
          <Link href="/admin/locations">Back to Locations</Link>
        </Button>
      </div>
    );
  }

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.LOCATION_READ]}
      fallback={
        <div className="text-center py-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600 mb-4">
            You don&apos;t have permission to view this location.
          </p>
          <Button asChild>
            <Link href="/admin/locations">Back to Locations</Link>
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/locations" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Locations
              </Link>
            </Button>
          </div>

          <PermissionGuard permissions={[PERMISSIONS.LOCATION_UPDATE]}>
            <Button asChild>
              <Link
                href={`/admin/locations/${locationId}/edit`}
                className="flex items-center gap-2"
              >
                <Edit className="h-4 w-4" />
                Edit Location
              </Link>
            </Button>
          </PermissionGuard>
        </div>

        {/* Location Details */}
        <LocationDetails location={location} />
      </div>
    </PermissionGuard>
  );
}
