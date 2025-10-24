/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import React, { createContext, useContext, useEffect, useState } from "react";

interface GoogleMapsContextType {
  isLoaded: boolean;
  error: string | null;
  google: typeof google | null;
}

const GoogleMapsContext = createContext<GoogleMapsContextType>({
  isLoaded: false,
  error: null,
  google: null,
});

export function useGoogleMaps() {
  const context = useContext(GoogleMapsContext);
  if (!context) {
    throw new Error("useGoogleMaps must be used within a GoogleMapsProvider");
  }
  return context;
}

interface GoogleMapsProviderProps {
  children: React.ReactNode;
  apiKey?: string;
  libraries?: string[];
}

export function GoogleMapsProvider({
  children,
  apiKey,
  libraries = ["places", "geometry"],
}: GoogleMapsProviderProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [google, setGoogle] = useState<any>(null);

  useEffect(() => {
    const loadGoogleMaps = async () => {
      try {
        const mapsApiKey =
          apiKey || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

        if (!mapsApiKey || mapsApiKey === "your_google_maps_api_key") {
          console.warn(
            "Google Maps API key not configured. Maps functionality will be limited."
          );
          setError("Google Maps API key not configured");
          return;
        }

        // Check if Google Maps is already loaded
        if ((window as any).google?.maps) {
          setGoogle((window as any).google);
          setIsLoaded(true);
          return;
        }

        // Set options for the Google Maps loader
        setOptions({
          key: mapsApiKey,
          version: "weekly",
        } as any);

        // Load the required libraries
        await importLibrary("maps");
        await importLibrary("places");
        await importLibrary("geometry");

        setGoogle((window as any).google);
        setIsLoaded(true);
      } catch (err) {
        console.error("Failed to load Google Maps:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load Google Maps"
        );
      }
    };

    if (typeof window !== "undefined") {
      loadGoogleMaps();
    }
  }, [apiKey, libraries]);

  return (
    <GoogleMapsContext.Provider value={{ isLoaded, error, google }}>
      {children}
    </GoogleMapsContext.Provider>
  );
}
