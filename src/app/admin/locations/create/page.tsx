"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { LocationForm } from "@/components/locations/LocationForm";
import { Button } from "@/components/ui/button";
import { useCreateLocation } from "@/hooks/useLocations";
import { PERMISSIONS } from "@/lib/permissions";
import { CreateLocationForm, UpdateLocationForm } from "@/types/backend";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateLocationPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createLocationMutation = useCreateLocation();

  const handleSubmit = async (data: UpdateLocationForm) => {
    console.log(
      "Location Data=========================================, ",
      data
    );
    setIsSubmitting(true);
    try {
      await createLocationMutation.mutateAsync(data as CreateLocationForm);
      router.push("/admin/locations");
    } catch (error) {
      console.error("Failed to create location:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.LOCATION_CREATE]}
      fallback={
        <div className="text-center py-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600 mb-4">
            You do not have permission to create locations.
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
            <Link href="/admin/locations" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Locations
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Create Location
            </h1>
            <p className="text-gray-600">
              Add a new pickup or dropoff location
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg border p-6">
          <LocationForm
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Create Location"
          />
        </div>
      </div>
    </PermissionGuard>
  );
}
