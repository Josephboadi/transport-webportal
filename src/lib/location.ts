import React from "react";

// Location types
export interface Location {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  type: "pickup" | "dropoff" | "terminal" | "stop" | "waypoint";
  status: "active" | "inactive" | "maintenance";
  metadata?: Record<string, unknown>;
}

export interface Route {
  id: string;
  name: string;
  code: string;
  description?: string;
  pickupLocation: Location;
  dropoffLocation: Location;
  waypoints: Location[];
  distance: number; // in meters
  estimatedDuration: number; // in minutes
  basePrice: number;
  perStopPrice: number;
  status: "active" | "inactive" | "seasonal";
  schedule: RouteSchedule[];
  metadata?: Record<string, unknown>;
}

export interface RouteSchedule {
  id: string;
  routeId: string;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  departureTimes: string[];
  validFrom: Date;
  validTo?: Date;
  isActive: boolean;
}

export interface GeocodingResult {
  address: string;
  latitude: number;
  longitude: number;
  placeId?: string;
  types: string[];
  components: {
    streetNumber?: string;
    streetName?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
}

// Google API response types
export interface AddressComponent {
  long_name: string;
  short_name: string;
  types: string[];
}

export interface PlacePrediction {
  description: string;
  place_id: string;
  types: string[];
  structured_formatting?: {
    main_text: string;
  };
}

export interface DirectionsLeg {
  start_address: string;
  end_address: string;
  start_location: { lat: number; lng: number };
  end_location: { lat: number; lng: number };
  distance: { text: string; value: number };
  duration: { text: string; value: number };
  steps: DirectionsStep[];
}

export interface DirectionsStep {
  html_instructions: string;
  distance: { text: string; value: number };
  duration: { text: string; value: number };
  start_location: { lat: number; lng: number };
  end_location: { lat: number; lng: number };
  polyline: { points: string };
  maneuver?: {
    bearing_before: number;
    location: { lat: number; lng: number };
  };
}

export interface DirectionsRoute {
  legs: DirectionsLeg[];
  bounds: {
    northeast: { lat: number; lng: number };
    southwest: { lat: number; lng: number };
  };
}

export interface DirectionsResult {
  routes: RouteLeg[];
  totalDistance: number;
  totalDuration: number;
  waypoints: Location[];
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

export interface RouteLeg {
  startLocation: Location;
  endLocation: Location;
  distance: number;
  duration: number;
  steps: RouteStep[];
  polyline: string;
}

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  startLocation: { latitude: number; longitude: number };
  endLocation: { latitude: number; longitude: number };
  polyline: string;
  maneuver?: {
    bearing: number;
    location: { latitude: number; longitude: number };
  };
}

export interface LocationSearchOptions {
  query: string;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  radius?: number; // in meters
  types?: string[];
  limit?: number;
}

export interface LocationServiceConfig {
  apiKey: string;
  baseUrl: string;
  enableGeocoding: boolean;
  enableDirections: boolean;
  enablePlaces: boolean;
  defaultRadius: number;
  maxResults: number;
  cacheEnabled: boolean;
  cacheExpiration: number; // in milliseconds
}

// Location Service
export class LocationService {
  private config: LocationServiceConfig;
  private cache: Map<string, { data: unknown; timestamp: number }> = new Map();

  constructor(config: LocationServiceConfig) {
    this.config = config;
  }

  // Geocoding - Convert address to coordinates
  async geocode(address: string): Promise<GeocodingResult | null> {
    if (!this.config.enableGeocoding) {
      throw new Error("Geocoding is disabled");
    }

    const cacheKey = `geocode:${address}`;
    const cached = this.getFromCache<GeocodingResult>(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(
        `${this.config.baseUrl}/geocode/json?address=${encodeURIComponent(
          address
        )}&key=${this.config.apiKey}`
      );

      if (!response.ok) {
        throw new Error(`Geocoding failed: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.status !== "OK" || !data.results || data.results.length === 0) {
        return null;
      }

      const result = data.results[0];
      const geocodingResult: GeocodingResult = {
        address: result.formatted_address,
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
        placeId: result.place_id,
        types: result.types,
        components: this.extractAddressComponents(result.address_components),
      };

      this.setCache(cacheKey, geocodingResult);
      return geocodingResult;
    } catch (error) {
      console.error("Geocoding error:", error);
      return null;
    }
  }

  // Reverse Geocoding - Convert coordinates to address
  async reverseGeocode(
    latitude: number,
    longitude: number
  ): Promise<GeocodingResult | null> {
    if (!this.config.enableGeocoding) {
      throw new Error("Geocoding is disabled");
    }

    const cacheKey = `reverse:${latitude},${longitude}`;
    const cached = this.getFromCache<GeocodingResult>(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(
        `${this.config.baseUrl}/geocode/json?latlng=${latitude},${longitude}&key=${this.config.apiKey}`
      );

      if (!response.ok) {
        throw new Error(`Reverse geocoding failed: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.status !== "OK" || !data.results || data.results.length === 0) {
        return null;
      }

      const result = data.results[0];
      const geocodingResult: GeocodingResult = {
        address: result.formatted_address,
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
        placeId: result.place_id,
        types: result.types,
        components: this.extractAddressComponents(result.address_components),
      };

      this.setCache(cacheKey, geocodingResult);
      return geocodingResult;
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      return null;
    }
  }

  // Places Search - Search for places
  async searchPlaces(
    options: LocationSearchOptions
  ): Promise<GeocodingResult[]> {
    if (!this.config.enablePlaces) {
      throw new Error("Places search is disabled");
    }

    const cacheKey = `places:${JSON.stringify(options)}`;
    const cached = this.getFromCache<GeocodingResult[]>(cacheKey);
    if (cached) return cached;

    try {
      const params = new URLSearchParams({
        input: options.query,
        key: this.config.apiKey,
      });

      if (options.bounds) {
        params.append(
          "bounds",
          `${options.bounds.south},${options.bounds.west}|${options.bounds.north},${options.bounds.east}`
        );
      }

      if (options.radius) {
        params.append("radius", options.radius.toString());
      }

      if (options.types) {
        params.append("types", options.types.join("|"));
      }

      const response = await fetch(
        `${this.config.baseUrl}/place/autocomplete/json?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`Places search failed: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.status !== "OK" || !data.predictions) {
        return [];
      }

      const results: GeocodingResult[] = data.predictions
        .slice(0, options.limit || this.config.maxResults)
        .map((prediction: PlacePrediction) => ({
          address: prediction.description,
          latitude: 0, // Will be populated when place details are fetched
          longitude: 0,
          placeId: prediction.place_id,
          types: prediction.types,
          components: {}, // Address components not available in autocomplete
        }));

      this.setCache(cacheKey, results);
      return results;
    } catch (error) {
      console.error("Places search error:", error);
      return [];
    }
  }

  // Get Place Details
  async getPlaceDetails(placeId: string): Promise<GeocodingResult | null> {
    if (!this.config.enablePlaces) {
      throw new Error("Places search is disabled");
    }

    const cacheKey = `place:${placeId}`;
    const cached = this.getFromCache<GeocodingResult>(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(
        `${this.config.baseUrl}/place/details/json?place_id=${placeId}&key=${this.config.apiKey}`
      );

      if (!response.ok) {
        throw new Error(`Place details failed: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.status !== "OK" || !data.result) {
        return null;
      }

      const result = data.result;
      const geocodingResult: GeocodingResult = {
        address: result.formatted_address,
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
        placeId: result.place_id,
        types: result.types,
        components: this.extractAddressComponents(result.address_components),
      };

      this.setCache(cacheKey, geocodingResult);
      return geocodingResult;
    } catch (error) {
      console.error("Place details error:", error);
      return null;
    }
  }

  // Directions - Get route between points
  async getDirections(
    origin: { latitude: number; longitude: number },
    destination: { latitude: number; longitude: number },
    waypoints?: { latitude: number; longitude: number }[]
  ): Promise<DirectionsResult | null> {
    if (!this.config.enableDirections) {
      throw new Error("Directions are disabled");
    }

    const cacheKey = `directions:${JSON.stringify({
      origin,
      destination,
      waypoints,
    })}`;
    const cached = this.getFromCache<DirectionsResult>(cacheKey);
    if (cached) return cached;

    try {
      const params = new URLSearchParams({
        origin: `${origin.latitude},${origin.longitude}`,
        destination: `${destination.latitude},${destination.longitude}`,
        key: this.config.apiKey,
      });

      if (waypoints && waypoints.length > 0) {
        const waypointParams = waypoints
          .map((wp) => `${wp.latitude},${wp.longitude}`)
          .join("|");
        params.append("waypoints", waypointParams);
      }

      const response = await fetch(
        `${this.config.baseUrl}/directions/json?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`Directions failed: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.status !== "OK" || !data.routes || data.routes.length === 0) {
        return null;
      }

      const route = data.routes[0];
      const directionsResult: DirectionsResult = {
        routes: route.legs.map((leg: DirectionsLeg) => this.parseRouteLeg(leg)),
        totalDistance: route.legs.reduce(
          (sum: number, leg: DirectionsLeg) => sum + leg.distance.value,
          0
        ),
        totalDuration: route.legs.reduce(
          (sum: number, leg: DirectionsLeg) => sum + leg.duration.value,
          0
        ),
        waypoints: this.extractWaypoints(route),
        bounds: {
          north: route.bounds.northeast.lat,
          south: route.bounds.southwest.lat,
          east: route.bounds.northeast.lng,
          west: route.bounds.southwest.lng,
        },
      };

      this.setCache(cacheKey, directionsResult);
      return directionsResult;
    } catch (error) {
      console.error("Directions error:", error);
      return null;
    }
  }

  // Calculate distance between two points
  calculateDistance(
    point1: { latitude: number; longitude: number },
    point2: { latitude: number; longitude: number }
  ): number {
    const R = 6371000; // Earth's radius in meters
    const dLat = this.toRadians(point2.latitude - point1.latitude);
    const dLon = this.toRadians(point2.longitude - point1.longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(point1.latitude)) *
        Math.cos(this.toRadians(point2.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Get current user location
  async getCurrentLocation(): Promise<{
    latitude: number;
    longitude: number;
  } | null> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          reject(new Error(`Geolocation error: ${error.message}`));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000, // 5 minutes
        }
      );
    });
  }

  // Watch user location
  watchLocation(
    callback: (location: { latitude: number; longitude: number }) => void,
    errorCallback?: (error: Error) => void
  ): () => void {
    if (!navigator.geolocation) {
      errorCallback?.(new Error("Geolocation is not supported"));
      return () => {};
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        callback({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        errorCallback?.(new Error(`Geolocation error: ${error.message}`));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }

  // Private helper methods
  private extractAddressComponents(
    components: AddressComponent[]
  ): GeocodingResult["components"] {
    const result: GeocodingResult["components"] = {};

    components.forEach((component) => {
      const types = component.types;

      if (types.includes("street_number")) {
        result.streetNumber = component.long_name;
      } else if (types.includes("route")) {
        result.streetName = component.long_name;
      } else if (types.includes("locality")) {
        result.city = component.long_name;
      } else if (types.includes("administrative_area_level_1")) {
        result.state = component.long_name;
      } else if (types.includes("country")) {
        result.country = component.long_name;
      } else if (types.includes("postal_code")) {
        result.postalCode = component.long_name;
      }
    });

    return result;
  }

  private parseRouteLeg(leg: DirectionsLeg): RouteLeg {
    return {
      startLocation: {
        id: "",
        name: leg.start_address,
        address: leg.start_address,
        latitude: leg.start_location.lat,
        longitude: leg.start_location.lng,
        city: "",
        state: "",
        country: "",
        postalCode: "",
        type: "waypoint",
        status: "active",
      },
      endLocation: {
        id: "",
        name: leg.end_address,
        address: leg.end_address,
        latitude: leg.end_location.lat,
        longitude: leg.end_location.lng,
        city: "",
        state: "",
        country: "",
        postalCode: "",
        type: "waypoint",
        status: "active",
      },
      distance: leg.distance.value,
      duration: leg.duration.value,
      steps: leg.steps.map((step: DirectionsStep) => ({
        instruction: step.html_instructions.replace(/<[^>]*>/g, ""),
        distance: step.distance.value,
        duration: step.duration.value,
        startLocation: {
          latitude: step.start_location.lat,
          longitude: step.start_location.lng,
        },
        endLocation: {
          latitude: step.end_location.lat,
          longitude: step.end_location.lng,
        },
        polyline: step.polyline.points,
        maneuver: step.maneuver
          ? {
              bearing: step.maneuver.bearing_before || 0,
              location: {
                latitude: step.maneuver.location.lat,
                longitude: step.maneuver.location.lng,
              },
            }
          : undefined,
      })),
      polyline: leg.steps
        .map((step: DirectionsStep) => step.polyline.points)
        .join(""),
    };
  }

  private extractWaypoints(route: DirectionsRoute): Location[] {
    const waypoints: Location[] = [];

    if (route.legs && route.legs.length > 0) {
      route.legs.forEach((leg: DirectionsLeg, index: number) => {
        if (index === 0) {
          waypoints.push({
            id: `start-${Date.now()}`,
            name: leg.start_address,
            address: leg.start_address,
            latitude: leg.start_location.lat,
            longitude: leg.start_location.lng,
            city: "",
            state: "",
            country: "",
            postalCode: "",
            type: "waypoint",
            status: "active",
          });
        }

        if (index === route.legs.length - 1) {
          waypoints.push({
            id: `end-${Date.now()}`,
            name: leg.end_address,
            address: leg.end_address,
            latitude: leg.end_location.lat,
            longitude: leg.end_location.lng,
            city: "",
            state: "",
            country: "",
            postalCode: "",
            type: "waypoint",
            status: "active",
          });
        }
      });
    }

    return waypoints;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private getFromCache<T>(key: string): T | null {
    if (!this.config.cacheEnabled) return null;

    const cached = this.cache.get(key);
    if (!cached) return null;

    if (Date.now() - cached.timestamp > this.config.cacheExpiration) {
      this.cache.delete(key);
      return null;
    }

    return cached.data as T;
  }

  private setCache<T>(key: string, data: T): void {
    if (!this.config.cacheEnabled) return;

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });

    // Clean up old cache entries
    if (this.cache.size > 1000) {
      const oldestKey = Array.from(this.cache.keys())[0];
      this.cache.delete(oldestKey);
    }
  }
}

// React hook for location services
export function useLocationService(config?: Partial<LocationServiceConfig>) {
  const [locationService] = React.useState(() => {
    const defaultConfig: LocationServiceConfig = {
      apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
      baseUrl: "https://maps.googleapis.com/maps/api",
      enableGeocoding: true,
      enableDirections: true,
      enablePlaces: true,
      defaultRadius: 5000, // 5km
      maxResults: 10,
      cacheEnabled: true,
      cacheExpiration: 300000, // 5 minutes
      ...config,
    };

    return new LocationService(defaultConfig);
  });

  const [currentLocation, setCurrentLocation] = React.useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isLocating, setIsLocating] = React.useState(false);
  const [locationError, setLocationError] = React.useState<string | null>(null);

  // Get current location
  const getCurrentLocation = React.useCallback(async () => {
    setIsLocating(true);
    setLocationError(null);

    try {
      const location = await locationService.getCurrentLocation();
      setCurrentLocation(location);
      return location;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      setLocationError(errorMessage);
      return null;
    } finally {
      setIsLocating(false);
    }
  }, [locationService]);

  // Search places
  const searchPlaces = React.useCallback(
    async (options: LocationSearchOptions) => {
      try {
        return await locationService.searchPlaces(options);
      } catch (error) {
        console.error("Search places error:", error);
        return [];
      }
    },
    [locationService]
  );

  // Geocode address
  const geocode = React.useCallback(
    async (address: string) => {
      try {
        return await locationService.geocode(address);
      } catch (error) {
        console.error("Geocode error:", error);
        return null;
      }
    },
    [locationService]
  );

  // Get directions
  const getDirections = React.useCallback(
    async (
      origin: { latitude: number; longitude: number },
      destination: { latitude: number; longitude: number },
      waypoints?: { latitude: number; longitude: number }[]
    ) => {
      try {
        return await locationService.getDirections(
          origin,
          destination,
          waypoints
        );
      } catch (error) {
        console.error("Directions error:", error);
        return null;
      }
    },
    [locationService]
  );

  // Calculate distance
  const calculateDistance = React.useCallback(
    (
      point1: { latitude: number; longitude: number },
      point2: { latitude: number; longitude: number }
    ) => {
      return locationService.calculateDistance(point1, point2);
    },
    [locationService]
  );

  return {
    locationService,
    currentLocation,
    isLocating,
    locationError,
    getCurrentLocation,
    searchPlaces,
    geocode,
    getDirections,
    calculateDistance,
  };
}

// Location Search Component
export function LocationSearch({
  onLocationSelect,
  placeholder = "Search for a location...",
  bounds,
  radius,
  types,
  limit = 5,
}: {
  onLocationSelect: (location: GeocodingResult) => void;
  placeholder?: string;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  radius?: number;
  types?: string[];
  limit?: number;
}) {
  const { searchPlaces } = useLocationService();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<GeocodingResult[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [showResults, setShowResults] = React.useState(false);

  const debouncedSearch = React.useMemo(
    () =>
      debounce(async (searchQuery: string) => {
        if (!searchQuery.trim()) {
          setResults([]);
          setShowResults(false);
          return;
        }

        setIsLoading(true);
        try {
          const searchResults = await searchPlaces({
            query: searchQuery,
            bounds,
            radius,
            types,
            limit,
          });
          setResults(searchResults);
          setShowResults(true);
        } catch (error) {
          console.error("Search error:", error);
          setResults([]);
        } finally {
          setIsLoading(false);
        }
      }, 300),
    [searchPlaces, bounds, radius, types, limit]
  );

  React.useEffect(() => {
    debouncedSearch(query);
  }, [query, debouncedSearch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  const handleLocationSelect = (location: GeocodingResult) => {
    setQuery(location.address);
    setShowResults(false);
    onLocationSelect(location);
  };

  return React.createElement("div", { className: "relative" }, [
    React.createElement("input", {
      key: "input",
      type: "text",
      value: query,
      onChange: handleInputChange,
      placeholder,
      className:
        "w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent",
    }),

    (isLoading || results.length > 0) && showResults
      ? React.createElement(
          "div",
          {
            key: "results",
            className:
              "absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto",
          },
          [
            isLoading
              ? React.createElement(
                  "div",
                  {
                    key: "loading",
                    className: "px-4 py-2 text-gray-500",
                  },
                  "Loading..."
                )
              : null,

            !isLoading && results.length === 0
              ? React.createElement(
                  "div",
                  {
                    key: "no-results",
                    className: "px-4 py-2 text-gray-500",
                  },
                  "No results found"
                )
              : null,

            results.map((result, index) =>
              React.createElement(
                "div",
                {
                  key: index,
                  onClick: () => handleLocationSelect(result),
                  className:
                    "px-4 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0",
                },
                result.address
              )
            ),
          ]
        )
      : null,
  ]);
}

// Debounce utility
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Create location service instance
export function createLocationService(
  config?: Partial<LocationServiceConfig>
): LocationService {
  const defaultConfig: LocationServiceConfig = {
    apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    baseUrl: "https://maps.googleapis.com/maps/api",
    enableGeocoding: true,
    enableDirections: true,
    enablePlaces: true,
    defaultRadius: 5000,
    maxResults: 10,
    cacheEnabled: true,
    cacheExpiration: 300000,
    ...config,
  };

  return new LocationService(defaultConfig);
}
