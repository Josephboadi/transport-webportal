/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { useGoogleMaps } from "@/providers/GoogleMapsProvider";
import { Crosshair, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface MapPickerProps {
  value?: { lat: number; lng: number };
  onChange?: (coordinates: { lat: number; lng: number }) => void;
  onLocationSelect?: (coordinates: { lat: number; lng: number }) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  zoom?: number;
  showCurrentLocation?: boolean;
}

export function MapPicker({
  value,
  onChange,
  onLocationSelect,
  placeholder = "Click on the map to select a location",
  className = "",
  style = { width: "100%", height: "300px" },
  zoom = 10,
  showCurrentLocation = true,
}: MapPickerProps) {
  const { isLoaded, google } = useGoogleMaps();
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [marker, setMarker] = useState<any>(null);
  const [selectedCoords, setSelectedCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(value || null);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !google || !mapRef.current) return;

    const center = selectedCoords || { lat: 40.7128, lng: -74.006 }; // Default to NYC

    const mapInstance = new google.maps.Map(mapRef.current, {
      center,
      zoom,
      mapTypeControl: true,
      streetViewControl: false,
      fullscreenControl: true,
    });

    // Add click listener for coordinate selection
    mapInstance.addListener("click", (event: any) => {
      const lat = event.latLng.lat();
      const lng = event.latLng.lng();
      const coords = { lat, lng };

      setSelectedCoords(coords);
      onChange?.(coords);
      onLocationSelect?.(coords);
    });

    setMap(mapInstance);

    return () => {
      if (marker) {
        marker.setMap(null);
      }
    };
  }, [isLoaded, google, zoom, onChange, onLocationSelect]);

  // Update marker when coordinates change
  useEffect(() => {
    if (!map || !google) return;

    // Remove existing marker
    if (marker) {
      marker.setMap(null);
    }

    if (selectedCoords) {
      const newMarker = new google.maps.Marker({
        position: selectedCoords,
        map,
        title: `Selected location: ${selectedCoords.lat.toFixed(
          6
        )}, ${selectedCoords.lng.toFixed(6)}`,
        icon: {
          url:
            "data:image/svg+xml;charset=UTF-8," +
            encodeURIComponent(`
            <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="18" fill="#3B82F6" stroke="white" stroke-width="3"/>
              <circle cx="20" cy="20" r="8" fill="white"/>
            </svg>
          `),
          scaledSize: new google.maps.Size(40, 40),
        },
        draggable: true,
      });

      // Add drag listener
      newMarker.addListener("dragend", (event: any) => {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        const coords = { lat, lng };

        setSelectedCoords(coords);
        onChange?.(coords);
        onLocationSelect?.(coords);
      });

      setMarker(newMarker);

      // Center map on marker
      map.setCenter(selectedCoords);
    }
  }, [map, google, selectedCoords, onChange, onLocationSelect]);

  // Update selectedCoords when value prop changes
  useEffect(() => {
    if (value) {
      setSelectedCoords(value);
    }
  }, [value]);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setSelectedCoords(coords);
        onChange?.(coords);
        onLocationSelect?.(coords);
      },
      (error) => {
        console.error("Error getting current location:", error);
        alert(
          "Unable to get your current location. Please check your browser permissions."
        );
      }
    );
  };

  if (!isLoaded) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 ${className}`}
        style={style}
      >
        <div className="text-center">
          <MapPin className="mx-auto h-8 w-8 text-gray-400 mb-2" />
          <div className="text-gray-500">Loading map...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {selectedCoords ? (
            <span>
              Selected: {selectedCoords.lat.toFixed(6)},{" "}
              {selectedCoords.lng.toFixed(6)}
            </span>
          ) : (
            <span>{placeholder}</span>
          )}
        </div>
        {showCurrentLocation && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGetCurrentLocation}
            className="flex items-center gap-2"
          >
            <Crosshair className="h-4 w-4" />
            Use Current Location
          </Button>
        )}
      </div>

      {/* Map */}
      <div
        ref={mapRef}
        className="rounded-lg overflow-hidden border cursor-crosshair"
        style={style}
      />

      {/* Instructions */}
      <div className="text-xs text-gray-500 text-center">
        Click on the map to select a location, or drag the marker to adjust the
        position.
      </div>
    </div>
  );
}
