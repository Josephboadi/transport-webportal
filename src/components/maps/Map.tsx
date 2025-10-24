/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useGoogleMaps } from "@/providers/GoogleMapsProvider";
import { Location } from "@/types/backend";
import { useEffect, useRef, useState } from "react";

interface MapProps {
  locations?: Location[];
  center?: { lat: number; lng: number };
  zoom?: number;
  onLocationClick?: (location: Location) => void;
  onMapClick?: (lat: number, lng: number) => void;
  selectedLocationId?: string;
  className?: string;
  style?: React.CSSProperties;
  showCenterMarker?: boolean; // Show a marker at the center position
}

export function Map({
  locations = [],
  center = { lat: 40.7128, lng: -74.006 }, // Default to NYC
  zoom = 10,
  onLocationClick,
  onMapClick,
  selectedLocationId,
  className = "",
  style = { width: "100%", height: "400px" },
  showCenterMarker = false,
}: MapProps) {
  const { isLoaded, google, error } = useGoogleMaps();
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const markersRef = useRef<any[]>([]);
  const centerMarkerRef = useRef<any>(null);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !google || !mapRef.current) return;

    const mapInstance = new google.maps.Map(mapRef.current, {
      center,
      zoom,
      mapTypeControl: true,
      streetViewControl: true,
      fullscreenControl: true,
    });

    // Add click listener for map
    if (onMapClick) {
      mapInstance.addListener("click", (event: any) => {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        onMapClick(lat, lng);
      });
    }

    setMap(mapInstance);

    return () => {
      // Cleanup markers
      markersRef.current.forEach((marker) => marker.setMap(null));
    };
  }, [isLoaded, google, center, zoom, onMapClick]);

  // Update markers when locations change
  useEffect(() => {
    if (!map || !google) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null));

    const newMarkers = locations
      .filter((location) => {
        // Filter out locations with invalid coordinates
        const lat = parseFloat(location.latitude as any);
        const lng = parseFloat(location.longitude as any);
        return !isNaN(lat) && !isNaN(lng);
      })
      .map((location) => {
        const isSelected = selectedLocationId === location.id;
        // Ensure coordinates are numbers
        const lat = parseFloat(location.latitude as any);
        const lng = parseFloat(location.longitude as any);

        const markerOptions: any = {
          position: { lat, lng },
          map,
          title: location.name,
        };

        if (isSelected) {
          markerOptions.icon = {
            url:
              "data:image/svg+xml;charset=UTF-8," +
              encodeURIComponent(`
            <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="18" fill="#3B82F6" stroke="white" stroke-width="3"/>
              <circle cx="20" cy="20" r="8" fill="white"/>
            </svg>
          `),
            scaledSize: new google.maps.Size(40, 40),
          };
        }

        const marker = new google.maps.Marker(markerOptions);

        // Add click listener for marker
        if (onLocationClick) {
          marker.addListener("click", () => {
            onLocationClick(location);
          });
        }

        // Add info window
        const infoWindow = new google.maps.InfoWindow({
          content: `
          <div style="max-width: 200px;">
            <h3 style="margin: 0 0 8px 0; font-weight: bold;">${location.name}</h3>
            <p style="margin: 0 0 4px 0;">${location.address}</p>
            <p style="margin: 0; font-size: 12px; color: #666;">
              Type: ${location.locationType}
            </p>
          </div>
        `,
        });

        marker.addListener("mouseover", () => {
          infoWindow.open(map, marker);
        });

        marker.addListener("mouseout", () => {
          infoWindow.close();
        });

        return marker;
      });

    markersRef.current = newMarkers;

    // Fit bounds to show all markers if there are valid locations
    const validLocations = locations.filter((location) => {
      const lat = parseFloat(location.latitude as any);
      const lng = parseFloat(location.longitude as any);
      return !isNaN(lat) && !isNaN(lng);
    });

    if (validLocations.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      validLocations.forEach((location) => {
        const lat = parseFloat(location.latitude as any);
        const lng = parseFloat(location.longitude as any);
        bounds.extend({ lat, lng });
      });
      map.fitBounds(bounds);

      // Don't zoom in too much for single location
      if (validLocations.length === 1) {
        map.setZoom(Math.min(map.getZoom(), 15));
      }
    }
  }, [map, google, locations, selectedLocationId, onLocationClick]);

  // Update center when center prop changes and manage center marker
  useEffect(() => {
    if (!map || !google) return;

    if (center) {
      map.setCenter(center);
    }

    // Manage center marker
    if (showCenterMarker && center) {
      // Remove existing center marker
      if (centerMarkerRef.current) {
        centerMarkerRef.current.setMap(null);
      }

      // Create new center marker with custom icon
      const marker = new google.maps.Marker({
        position: center,
        map,
        title: "Selected Location",
        icon: {
          url:
            "data:image/svg+xml;charset=UTF-8," +
            encodeURIComponent(`
            <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="18" fill="#EF4444" stroke="white" stroke-width="3"/>
              <circle cx="20" cy="20" r="8" fill="white"/>
            </svg>
          `),
          scaledSize: new google.maps.Size(40, 40),
          anchor: new google.maps.Point(20, 20),
        },
        animation: google.maps.Animation.DROP,
      });

      centerMarkerRef.current = marker;
    } else if (centerMarkerRef.current) {
      // Remove center marker if showCenterMarker is false
      centerMarkerRef.current.setMap(null);
      centerMarkerRef.current = null;
    }

    return () => {
      if (centerMarkerRef.current) {
        centerMarkerRef.current.setMap(null);
      }
    };
  }, [map, google, center, showCenterMarker]);

  if (error) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gray-100 rounded-lg ${className}`}
        style={style}
      >
        <div className="text-center p-4">
          <div className="text-red-500 font-semibold mb-2">Map Unavailable</div>
          <div className="text-sm text-gray-600">
            {error === "Google Maps API key not configured"
              ? "Please configure your Google Maps API key in the environment variables."
              : "Failed to load Google Maps. Please check your internet connection and API key."}
          </div>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 rounded-lg ${className}`}
        style={style}
      >
        <div className="flex flex-col items-center gap-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <div className="text-gray-500">Loading map...</div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mapRef}
      className={`rounded-lg overflow-hidden ${className}`}
      style={style}
    />
  );
}
