"use client";

import { Map } from "@/components/maps/Map";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Location } from "@/types/backend";
import { Calendar, CheckCircle, MapPin, User, XCircle } from "lucide-react";

interface LocationDetailsProps {
  location: Location;
}

export function LocationDetails({ location }: LocationDetailsProps) {
  const getLocationTypeColor = (locationType: string) => {
    switch (locationType) {
      case "PICKUP":
        return "bg-green-100 text-green-800";
      case "DROPOFF":
        return "bg-blue-100 text-blue-800";
      case "BOTH":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{location.name}</h1>
          <p className="text-gray-600 mt-1">{location.address}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getLocationTypeColor(location.locationType)}>
            {location.locationType}
          </Badge>
          <Badge variant={location.isActive ? "default" : "secondary"}>
            {location.isActive ? (
              <>
                <CheckCircle className="w-3 h-3 mr-1" />
                Active
              </>
            ) : (
              <>
                <XCircle className="w-3 h-3 mr-1" />
                Inactive
              </>
            )}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Location Information */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Location Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Latitude
                  </label>
                  <p className="text-sm text-gray-900">{location?.latitude}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Longitude
                  </label>
                  <p className="text-sm text-gray-900">{location?.longitude}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">
                  Full Address
                </label>
                <p className="text-sm text-gray-900">{location.address}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">
                  Location Type
                </label>
                <p className="text-sm text-gray-900">{location.locationType}</p>
              </div>
            </CardContent>
          </Card>

          {/* Facilities */}
          {location.facilities && location.facilities.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Facilities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {location.facilities.map((facility, index) => (
                    <Badge key={index} variant="outline">
                      {facility}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Metadata */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Metadata
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Created by:</span>
                <span className="text-sm font-medium">
                  {location.createdBy}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Created:</span>
                <span className="text-sm font-medium">
                  {new Date(location.createdAt).toLocaleDateString()} at{" "}
                  {new Date(location.createdAt).toLocaleTimeString()}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">Last updated:</span>
                <span className="text-sm font-medium">
                  {new Date(location.updatedAt).toLocaleDateString()} at{" "}
                  {new Date(location.updatedAt).toLocaleTimeString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Map */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Location on Map</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-square rounded-lg overflow-hidden border">
                <Map
                  locations={[location]}
                  center={{
                    lat: Number(location.latitude),
                    lng: Number(location.longitude),
                  }}
                  zoom={15}
                  selectedLocationId={location.id}
                  style={{ height: "100%", width: "100%" }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
