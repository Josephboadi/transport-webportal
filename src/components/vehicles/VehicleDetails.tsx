"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Vehicle } from "@/types/backend";
import { Calendar, Gauge, Settings, Truck, Wrench } from "lucide-react";

interface VehicleDetailsProps {
  vehicle: Vehicle;
}

export function VehicleDetails({ vehicle }: VehicleDetailsProps) {
  const getStatusColor = (isActive: boolean) => {
    return isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 rounded-lg bg-gray-200 flex items-center justify-center">
              <Truck className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-2xl">
                {vehicle.make} {vehicle.model}
              </CardTitle>
              <div className="flex items-center space-x-2 mt-2">
                <Badge className={getStatusColor(vehicle.isActive)}>
                  {vehicle.isActive ? "Active" : "Inactive"}
                </Badge>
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
            <div>
              <p className="text-sm font-medium text-gray-500">
                Registration Number
              </p>
              <p className="text-sm font-mono">{vehicle.registrationNumber}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Year</p>
              <p className="text-sm">{vehicle.year}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Capacity</p>
              <p className="text-sm">{vehicle.capacity} passengers</p>
            </div>

            {vehicle.color && (
              <div>
                <p className="text-sm font-medium text-gray-500">Color</p>
                <p className="text-sm">{vehicle.color}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Registration & Insurance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Wrench className="mr-2 h-5 w-5" />
            Registration & Insurance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Insurance Policy Number
              </p>
              <p className="text-sm">{vehicle.insurancePolicyNumber}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">
                Insurance Expiry
              </p>
              <p className="text-sm">
                {formatDate(vehicle.insuranceExpiryDate)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Maintenance Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Gauge className="mr-2 h-5 w-5" />
            Maintenance Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vehicle.lastMaintenanceDate && (
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Last Maintenance
                </p>
                <p className="text-sm">
                  {formatDate(vehicle.lastMaintenanceDate)}
                </p>
              </div>
            )}

            {vehicle.nextMaintenanceDate && (
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Next Maintenance
                </p>
                <p className="text-sm">
                  {formatDate(vehicle.nextMaintenanceDate)}
                </p>
              </div>
            )}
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
              <p className="text-sm font-medium text-gray-500">Created At</p>
              <p className="text-sm">{formatDate(vehicle.createdAt)}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Last Updated</p>
              <p className="text-sm">{formatDate(vehicle.updatedAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
