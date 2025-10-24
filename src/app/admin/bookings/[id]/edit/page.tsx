"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { BookingForm } from "@/components/bookings/BookingForm";
import { Button } from "@/components/ui/button";
import { useBooking } from "@/hooks/useBookings";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function EditBookingPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const { data: booking, isLoading, error } = useBooking(bookingId);

  const handleSuccess = () => {
    router.push(`/admin/bookings/${bookingId}`);
  };

  const handleCancel = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading booking...</span>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Booking Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            The booking you&#39;re trying to edit doesn&#39;t exist or you
            don&#39;t have permission to edit it.
          </p>
          <Link href="/admin/bookings">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Bookings
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.BOOKING_UPDATE]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&#39;t have permission to edit bookings.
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
          <Link href={`/admin/bookings/${bookingId}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Booking</h1>
            <p className="mt-2 text-gray-600">
              Update information for Booking #
              {(booking as { verificationCode?: string }).verificationCode}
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
              Modify the booking details below. Changes will be saved
              immediately.
            </p>
          </div>
          <div className="p-6">
            <BookingForm
              booking={booking}
              onSuccess={handleSuccess}
              onCancel={handleCancel}
            />
          </div>
        </div>
      </div>
    </PermissionGuard>
  );
}
