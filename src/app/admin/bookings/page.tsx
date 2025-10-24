"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { BookingTable } from "@/components/bookings/BookingTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBookings } from "@/hooks/useBookings";
import { PERMISSIONS, PERMISSION_GROUPS } from "@/lib/permissions";
import {
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  Plus,
  Users,
  XCircle,
} from "lucide-react";
import Link from "next/link";

// Booking stats card component
function BookingStatsCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description?: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function BookingsPage() {
  const { data: bookingsResponse, isLoading } = useBookings({
    limit: 1000, // Get all bookings for stats
  });

  const bookings = bookingsResponse?.data || [];

  // Calculate stats
  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter(
    (b) => b.bookingStatus === "CONFIRMED"
  ).length;
  const completedBookings = bookings.filter(
    (b) => b.bookingStatus === "COMPLETED"
  ).length;
  const cancelledBookings = bookings.filter(
    (b) => b.bookingStatus === "CANCELLED"
  ).length;
  const boardedBookings = bookings.filter(
    (b) => b.bookingStatus === "BOARDED"
  ).length;
  const totalRevenue = bookings
    .filter((b) => b.paymentStatus === "COMPLETED")
    .reduce((sum, b) => sum + (b.price || 0), 0);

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
              You don&apos;t have permission to view bookings.
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Bookings</h1>
            <p className="mt-2 text-gray-600">
              Manage and view all transportation bookings
            </p>
          </div>
          <PermissionGuard
            permissions={[PERMISSIONS.BOOKING_CREATE]}
            fallback={null}
          >
            <Button asChild>
              <Link href="/admin/bookings/create">
                <Plus className="mr-2 h-4 w-4" />
                New Booking
              </Link>
            </Button>
          </PermissionGuard>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <BookingStatsCard
            title="Total Bookings"
            value={totalBookings}
            icon={<Calendar className="h-4 w-4 text-muted-foreground" />}
            description="All time bookings"
          />
          <BookingStatsCard
            title="Confirmed"
            value={confirmedBookings}
            icon={<Clock className="h-4 w-4 text-muted-foreground" />}
            description="Awaiting trip"
          />
          <BookingStatsCard
            title="Completed"
            value={completedBookings}
            icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
            description="Successfully completed"
          />
          <BookingStatsCard
            title="Revenue"
            value={`$${Number(totalRevenue).toFixed(2)}`}
            icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
            description="From completed bookings"
          />
        </div>

        {/* Additional Stats Row */}
        <div className="grid gap-4 md:grid-cols-3">
          <BookingStatsCard
            title="Boarded"
            value={boardedBookings}
            icon={<Users className="h-4 w-4 text-muted-foreground" />}
            description="Currently on trips"
          />
          <BookingStatsCard
            title="Cancelled"
            value={cancelledBookings}
            icon={<XCircle className="h-4 w-4 text-muted-foreground" />}
            description="Cancelled bookings"
          />
          <BookingStatsCard
            title="Completion Rate"
            value={`${
              totalBookings > 0
                ? ((completedBookings / totalBookings) * 100).toFixed(1)
                : 0
            }%`}
            icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
            description="Success rate"
          />
        </div>

        {/* Bookings Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-lg">Loading bookings...</div>
              </div>
            ) : (
              <BookingTable />
            )}
          </CardContent>
        </Card>
      </div>
    </PermissionGuard>
  );
}
