"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { BookingForm } from "@/components/bookings/BookingForm";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateBookingPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSuccess = () => {
    router.push("/admin/bookings");
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.BOOKING_CREATE]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&apos;t have permission to create bookings.
            </p>
            <Link href="/admin/bookings">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Bookings
              </Button>
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Link href="/admin/bookings">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Create New Booking
            </h1>
            <p className="mt-2 text-gray-600">
              Create a new booking for a passenger on a specific trip
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Booking Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Fill in the details below to create a new booking. The price will
              be automatically calculated based on the route and selected stops.
            </p>
          </div>
          <div className="p-6">
            <BookingForm onSuccess={handleSuccess} onCancel={handleCancel} />
          </div>
        </div>
      </div>
    </PermissionGuard>
  );
}
