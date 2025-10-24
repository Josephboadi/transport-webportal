"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useBooking } from "@/hooks/useBookings";
import { PERMISSIONS, PERMISSION_GROUPS } from "@/lib/permissions";
import { BookingStatus, PaymentStatus } from "@/types/backend";
import { format } from "date-fns";
import { ArrowLeft, MapPin } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

// Extended type for booking with nested data
interface BookingWithDetails {
  id: string;
  verificationCode: string;
  qrCodeData: string;
  price: number;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  specialRequirements: string[];
  boardedAt?: string;
  droppedOffAt?: string;
  rating?: number;
  feedback?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
  tripId: string;
  userId: string;
  pickupLocationId: string;
  dropoffLocationId: string;
  trip?: {
    id: string;
    tripCode: string;
    scheduledDate: string;
    departureTime: string;
    status: string;
    route?: {
      id: string;
      routeName: string;
      routeCode: string;
    };
    driver?: {
      user?: {
        firstName?: string;
        lastName?: string;
      };
      vehicle?: {
        registrationNumber?: string;
      };
    };
  };
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phoneNumber?: string;
  };
  pickupLocation?: {
    id: string;
    name?: string;
    address?: string;
  };
  dropoffLocation?: {
    id: string;
    name?: string;
    address?: string;
  };
}

export default function BookingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.id as string;

  const { data: booking, isLoading, error } = useBooking(bookingId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading booking details...</div>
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
            The booking you&#39;re looking for doesn&#39;t exist or you
            don&#39;t have permission to view it.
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

  const statusColors: Record<BookingStatus, string> = {
    CONFIRMED: "default",
    BOARDED: "secondary",
    COMPLETED: "default",
    CANCELLED: "destructive",
    NO_SHOW: "destructive",
  };

  const paymentStatusColors: Record<PaymentStatus, string> = {
    PENDING: "secondary",
    COMPLETED: "default",
    FAILED: "destructive",
    REFUNDED: "outline",
    PARTIALLY_REFUNDED: "outline",
  };

  const bookingWithDetails = booking as unknown as BookingWithDetails;
  const trip = bookingWithDetails.trip;
  const user = bookingWithDetails.user;
  const pickupLocation = bookingWithDetails.pickupLocation;
  const dropoffLocation = bookingWithDetails.dropoffLocation;

  return (
    <PermissionGuard
      permissions={[...PERMISSION_GROUPS.BOOKING_MANAGEMENT]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600">
              You don&#39;t have permission to view booking details.
            </p>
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
              Booking #{booking.verificationCode}
            </h1>
            <p className="mt-2 text-gray-600">
              Booking details and management information
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Booking Information Card */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  Booking Information
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Basic booking details and status
                </p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Booking Code */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">
                      Booking Code
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {booking.verificationCode}
                    </p>
                  </div>

                  {/* Status */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">
                      Status
                    </h3>
                    <div className="mt-1">
                      <Badge
                        variant={
                          statusColors[booking.bookingStatus] as
                            | "default"
                            | "secondary"
                            | "destructive"
                            | "outline"
                        }
                      >
                        {booking.bookingStatus.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>

                  {/* Payment Status */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">
                      Payment Status
                    </h3>
                    <div className="mt-1">
                      <Badge
                        variant={
                          paymentStatusColors[booking.paymentStatus] as
                            | "default"
                            | "secondary"
                            | "destructive"
                            | "outline"
                        }
                      >
                        {booking.paymentStatus.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>

                  {/* Price */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Price</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      ${Number(booking.price).toFixed(2) || "0.00"}
                    </p>
                  </div>

                  {/* Created At */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">
                      Booked On
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {format(
                        new Date(booking.createdAt),
                        "MMMM d, yyyy 'at' h:mm a"
                      )}
                    </p>
                  </div>

                  {/* Boarded At */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">
                      Boarded At
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {booking.boardedAt
                        ? format(
                            new Date(booking.boardedAt),
                            "MMMM d, yyyy 'at' h:mm a"
                          )
                        : "Not boarded yet"}
                    </p>
                  </div>
                </div>

                {/* Special Requirements */}
                {booking.specialRequirements &&
                  booking.specialRequirements.length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-sm font-medium text-gray-900">
                        Special Requirements
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {booking.specialRequirements.map((req, index) => (
                          <Badge key={index} variant="outline">
                            {req}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>

            {/* Trip Information Card */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  Trip Information
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Trip details for this booking
                </p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {/* Route */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Route</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {trip?.route?.routeName} ({trip?.route?.routeCode})
                    </p>
                  </div>

                  {/* Trip Schedule */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        Date
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {trip?.scheduledDate
                          ? format(new Date(trip.scheduledDate), "MMMM d, yyyy")
                          : "N/A"}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        Departure Time
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {trip?.departureTime || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Driver Information */}
                  {trip?.driver && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        Driver
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {trip.driver.user?.firstName}{" "}
                        {trip.driver.user?.lastName}
                        {trip.driver.vehicle && (
                          <span className="ml-2">
                            ({trip.driver.vehicle.registrationNumber})
                          </span>
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Route Details Card */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  Route Details
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Pickup and dropoff locations
                </p>
              </div>
              <div className="p-6">
                <div className="space-y-6">
                  {/* Pickup Location */}
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-green-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        Pickup Location
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {pickupLocation?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {pickupLocation?.address}
                      </p>
                    </div>
                  </div>

                  {/* Dropoff Location */}
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-red-600" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        Dropoff Location
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {dropoffLocation?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {dropoffLocation?.address}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Passenger Information Card */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">
                  Passenger Information
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Booking passenger details
                </p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Name</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      {user?.firstName} {user?.lastName}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Email</h3>
                    <p className="mt-1 text-sm text-gray-600">{user?.email}</p>
                  </div>
                  {user?.phoneNumber && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        Phone
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {user.phoneNumber}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions Card */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Actions</h2>
                <p className="mt-1 text-sm text-gray-600">
                  Manage this booking
                </p>
              </div>
              <div className="p-6 space-y-3">
                <PermissionGuard
                  permissions={[PERMISSIONS.BOOKING_UPDATE]}
                  fallback={null}
                >
                  <Button className="w-full" asChild>
                    <Link href={`/admin/bookings/${bookingId}/edit`}>
                      Edit Booking
                    </Link>
                  </Button>
                </PermissionGuard>

                {booking.bookingStatus === "CONFIRMED" && (
                  <PermissionGuard
                    permissions={[PERMISSIONS.BOOKING_UPDATE]}
                    fallback={null}
                  >
                    <Button variant="outline" className="w-full">
                      Confirm Booking
                    </Button>
                  </PermissionGuard>
                )}

                {booking.paymentStatus === "PENDING" && (
                  <PermissionGuard
                    permissions={[PERMISSIONS.BOOKING_UPDATE]}
                    fallback={null}
                  >
                    <Button variant="outline" className="w-full">
                      Update Payment
                    </Button>
                  </PermissionGuard>
                )}

                {booking.bookingStatus !== "CANCELLED" &&
                  booking.bookingStatus !== "COMPLETED" && (
                    <PermissionGuard
                      permissions={[PERMISSIONS.BOOKING_UPDATE]}
                      fallback={null}
                    >
                      <Button variant="destructive" className="w-full">
                        Cancel Booking
                      </Button>
                    </PermissionGuard>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PermissionGuard>
  );
}
