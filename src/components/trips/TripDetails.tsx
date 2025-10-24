"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trip, TripStatus } from "@/types/backend";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  DollarSign,
  MapPin,
  Route as RouteIcon,
  Settings,
  User,
  Users,
  XCircle,
} from "lucide-react";

interface TripDetailsProps {
  trip: Trip;
}

export function TripDetails({ trip }: TripDetailsProps) {
  const getStatusBadge = (status: TripStatus) => {
    const variants: Record<
      TripStatus,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      [TripStatus.SCHEDULED]: "default",
      [TripStatus.READY_FOR_BOARDING]: "secondary",
      [TripStatus.BOARDING]: "outline",
      [TripStatus.IN_PROGRESS]: "default",
      [TripStatus.COMPLETED]: "secondary",
      [TripStatus.CANCELLED]: "destructive",
      [TripStatus.DELAYED]: "outline",
    };
    return <Badge variant={variants[status]}>{status.replace("_", " ")}</Badge>;
  };

  const getStatusIcon = (status: TripStatus) => {
    switch (status) {
      case TripStatus.SCHEDULED:
      case TripStatus.READY_FOR_BOARDING:
        return <Calendar className="h-4 w-4" />;
      case TripStatus.BOARDING:
      case TripStatus.IN_PROGRESS:
        return <AlertCircle className="h-4 w-4" />;
      case TripStatus.COMPLETED:
        return <CheckCircle className="h-4 w-4" />;
      case TripStatus.CANCELLED:
        return <XCircle className="h-4 w-4" />;
      case TripStatus.DELAYED:
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Settings className="h-4 w-4" />;
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTime = (time: string) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <RouteIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-2xl">{trip.tripCode}</CardTitle>
                <p className="text-gray-600">Trip ID: {trip.id}</p>
                <div className="flex items-center space-x-2 mt-2">
                  {getStatusIcon(trip.status)}
                  {getStatusBadge(trip.status)}
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <RouteIcon className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">Route ID</p>
                <p className="text-sm">
                  {trip.routeId
                    ? `Route #${trip.routeId.slice(-6)}`
                    : "Not assigned"}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <User className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">Driver ID</p>
                <p className="text-sm">
                  {trip.driverId
                    ? `Driver #${trip.driverId.slice(-6)}`
                    : "Not assigned"}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <DollarSign className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Available Seats
                </p>
                <p className="text-sm">{trip.availableSeats}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Users className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Passenger Count
                </p>
                <p className="text-sm">{trip.passengerCount}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Settings className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Current Location Index
                </p>
                <p className="text-sm">{trip.currentLocationIndex}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="mr-2 h-5 w-5" />
            Schedule Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">
                Scheduled Date
              </p>
              <p className="text-sm">
                {trip.scheduledDate
                  ? formatDate(trip.scheduledDate)
                  : "Not set"}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">
                Departure Time
              </p>
              <p className="text-sm">
                {trip.departureTime
                  ? formatTime(trip.departureTime)
                  : "Not set"}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">
                Actual Arrival Time
              </p>
              <p className="text-sm">
                {trip.actualArrivalTime
                  ? formatDate(trip.actualArrivalTime)
                  : "Not set"}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">
                Actual Departure Time
              </p>
              <p className="text-sm">
                {trip.actualDepartureTime
                  ? formatDate(trip.actualDepartureTime)
                  : "Not set"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Location Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="mr-2 h-5 w-5" />
            Location Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">
                Current Location ID
              </p>
              <p className="text-sm">
                {trip.currentLocationId
                  ? `Location #${trip.currentLocationId.slice(-6)}`
                  : "Not set"}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">
                Current Location Stage
              </p>
              <p className="text-sm">{trip.currentLocationStage}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Information */}
      {trip.status === TripStatus.IN_PROGRESS && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="mr-2 h-5 w-5" />
              Trip Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">
                  Started At
                </p>
                <p className="text-sm">
                  {trip.startedAt ? formatDate(trip.startedAt) : "Not started"}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">
                  Completed At
                </p>
                <p className="text-sm">
                  {trip.completedAt
                    ? formatDate(trip.completedAt)
                    : "Not completed"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Account Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="mr-2 h-5 w-5" />
            Account Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Created At</p>
              <p className="text-sm">{formatDate(trip.createdAt)}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Last Updated</p>
              <p className="text-sm">{formatDate(trip.updatedAt)}</p>
            </div>

            {trip.cancellationReason && (
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Cancellation Reason
                </p>
                <p className="text-sm">{trip.cancellationReason}</p>
              </div>
            )}

            {trip.notes && (
              <div>
                <p className="text-sm font-medium text-gray-500">Notes</p>
                <p className="text-sm">{trip.notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
