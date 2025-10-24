"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { LocationForm } from "@/components/locations/LocationForm";
import { Button } from "@/components/ui/button";
import { useLocation, useUpdateLocation } from "@/hooks/useLocations";
import { PERMISSIONS } from "@/lib/permissions";
import { UpdateLocationForm } from "@/types/backend";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function EditLocationPage() {
  const params = useParams();
  const router = useRouter();
  const locationId = params.id as string;

  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: location, isLoading, error } = useLocation(locationId);

  const updateLocationMutation = useUpdateLocation();

  const handleSubmit = async (data: UpdateLocationForm) => {
    setIsSubmitting(true);
    try {
      await updateLocationMutation.mutateAsync({
        id: locationId,
        data,
      });
      router.push(`/admin/locations/${locationId}`);
    } catch (error) {
      console.error("Failed to update location:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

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
          The location you&apos;re trying to edit doesn&apos;t exist or you
          don&apos;t have permission to edit it.
        </p>
        <Button asChild>
          <Link href="/admin/locations">Back to Locations</Link>
        </Button>
      </div>
    );
  }

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.LOCATION_UPDATE]}
      fallback={
        <div className="text-center py-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600 mb-4">
            You don&apos;t have permission to edit this location.
          </p>
          <Button asChild>
            <Link href="/admin/locations">Back to Locations</Link>
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link
              href={`/admin/locations/${locationId}`}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Location
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Location</h1>
            <p className="text-gray-600">
              Update location details and coordinates
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg border p-6">
          <LocationForm
            location={location}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Update Location"
          />
        </div>
      </div>
    </PermissionGuard>
  );
}
