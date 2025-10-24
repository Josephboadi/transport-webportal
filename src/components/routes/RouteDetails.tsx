"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Route } from "@/types/backend";
import {
  Calendar,
  Clock,
  DollarSign,
  MapPin,
  Route as RouteIcon,
  Settings,
  Users,
} from "lucide-react";

interface RouteDetailsProps {
  route: Route;
}

export function RouteDetails({ route }: RouteDetailsProps) {
  const getStatusColor = (isActive: boolean) => {
    return isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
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

  const formatOperatingDays = (days: number[]) => {
    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return days.map((day) => dayNames[day]).join(", ");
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
                <CardTitle className="text-2xl">{route.routeName}</CardTitle>
                <p className="text-gray-600">{route.routeCode}</p>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge className={getStatusColor(route.isActive)}>
                    {route.isActive ? "Active" : "Inactive"}
                  </Badge>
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
                <p className="text-sm font-medium text-gray-500">Route Code</p>
                <p className="text-sm">{route.routeCode}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Users className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Max Capacity
                </p>
                <p className="text-sm">{route.maxCapacity} passengers</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Clock className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">Duration</p>
                <p className="text-sm">
                  {route.estimatedDurationMinutes} minutes
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <DollarSign className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">Base Price</p>
                <p className="text-sm">${Number(route.basePrice).toFixed(2)}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <DollarSign className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Per Stop Price
                </p>
                <p className="text-sm">
                  ${Number(route.perStopPrice).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Settings className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Distance Based Pricing
                </p>
                <p className="text-sm">
                  {route.distanceBasedPricing ? "Enabled" : "Disabled"}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Operating Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="mr-2 h-5 w-5" />
            Operating Schedule
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-500 mb-2">
              Operating Days
            </p>
            <p className="text-sm">
              {formatOperatingDays(route.operatingDays)}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500 mb-2">
              Departure Times
            </p>
            <div className="flex flex-wrap gap-2">
              {route.departureTimes.map((time, index) => (
                <Badge key={index} variant="outline">
                  {time}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Route Locations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="mr-2 h-5 w-5" />
            Route Locations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">
                Pickup Locations
              </h4>
              <div className="space-y-2">
                {route?.locations?.map((dat) => {
                  if (dat.pickupId) {
                    return (
                      <p key={dat.id} className="text-sm text-gray-500">
                        {dat.pickup?.name}
                      </p>
                    );
                  }
                })}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">
                Dropoff Locations
              </h4>
              <div className="space-y-2">
                {route?.locations?.map((dat) => {
                  if (dat.dropoffId) {
                    return (
                      <p key={dat.id} className="text-sm text-gray-500">
                        {dat.dropoff?.name}
                      </p>
                    );
                  }
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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
              <p className="text-sm font-medium text-gray-500">Created By</p>
              <p className="text-sm">{route.createdBy}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Created At</p>
              <p className="text-sm">{formatDate(route.createdAt)}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Last Updated</p>
              <p className="text-sm">{formatDate(route.updatedAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
