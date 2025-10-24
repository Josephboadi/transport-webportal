"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { TripDetails } from "@/components/trips/TripDetails";
// import { TripDetails } from "@/components/trips/TripDetails";
import { Button } from "@/components/ui/button";
import { useTrip } from "@/hooks/useTrips";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft, Edit, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function TripDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const tripId = params.id as string;

  const { data: trip, isLoading, error } = useTrip(tripId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading trip details...</span>
        </div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Trip Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            The trip you&#39;re looking for doesn&#39;t exist or you don&#39;t
            have permission to view it.
          </p>
          <Link href="/admin/trips">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Trips
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.TRIP_READ]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&#39;t have permission to view trip details.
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
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/admin/trips">
              <Button variant="outline" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Trip Details</h1>
              <p className="mt-2 text-gray-600">
                View detailed information about {trip.tripCode}
              </p>
            </div>
          </div>

          <PermissionGuard
            permissions={[PERMISSIONS.TRIP_UPDATE]}
            fallback={null}
          >
            <Link href={`/admin/trips/${tripId}/edit`}>
              <Button>
                <Edit className="mr-2 h-4 w-4" />
                Edit Trip
              </Button>
            </Link>
          </PermissionGuard>
        </div>

        {/* Trip Details */}
        <TripDetails trip={trip} />
      </div>
    </PermissionGuard>
  );
}
