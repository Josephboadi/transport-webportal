import { QueryClient } from "@tanstack/react-query";
import axios from "axios";

// Cache configuration
export const cacheConfig = {
  // Default stale time (5 minutes)
  defaultStaleTime: 5 * 60 * 1000,

  // Default cache time (10 minutes)
  defaultCacheTime: 10 * 60 * 1000,

  // Long-lived cache (30 minutes)
  longCacheTime: 30 * 60 * 1000,

  // Short cache (2 minutes)
  shortCacheTime: 2 * 60 * 1000,

  // Real-time cache (30 seconds)
  realTimeCacheTime: 30 * 1000,
};

// Query key factories
export const queryKeys = {
  // Users
  users: ["users"] as const,
  user: (id: string) => ["users", id] as const,
  userStats: ["users", "stats"] as const,

  // Routes
  routes: ["routes"] as const,
  route: (id: string) => ["routes", id] as const,
  routeStats: ["routes", "stats"] as const,

  // Drivers
  drivers: ["drivers"] as const,
  driver: (id: string) => ["drivers", id] as const,
  driverStats: ["drivers", "stats"] as const,

  // Trips
  trips: ["trips"] as const,
  trip: (id: string) => ["trips", id] as const,
  tripStats: ["trips", "stats"] as const,

  // Bookings
  bookings: ["bookings"] as const,
  booking: (id: string) => ["bookings", id] as const,
  bookingStats: ["bookings", "stats"] as const,

  // Payments
  payments: ["payments"] as const,
  payment: (id: string) => ["payments", id] as const,
  paymentStats: ["payments", "stats"] as const,

  // Notifications
  notifications: ["notifications"] as const,
  notification: (id: string) => ["notifications", id] as const,
  notificationStats: ["notifications", "stats"] as const,

  // Permissions
  permissions: ["permissions"] as const,
  permission: (id: string) => ["permissions", id] as const,

  // Search
  search: (query: string) => ["search", query] as const,

  // Auth
  auth: ["auth"] as const,
  currentUser: ["auth", "currentUser"] as const,
};

// Create query client with custom configuration
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: cacheConfig.defaultStaleTime,
        gcTime: cacheConfig.defaultCacheTime,
        retry: (failureCount, error: unknown) => {
          // Don't retry on 4xx errors
          if (
            axios.isAxiosError(error) &&
            error.response?.status &&
            error.response.status >= 400 &&
            error.response.status < 500
          ) {
            return false;
          }
          // Retry up to 3 times for other errors
          return failureCount < 3;
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        // Enable background refetching for stale data
        refetchIntervalInBackground: true,
      },
      mutations: {
        retry: 1,
      },
    },
  });
}

// Cache helpers
export const cacheHelpers = {
  // Invalidate related caches
  invalidateUsers: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.users });
    queryClient.invalidateQueries({ queryKey: queryKeys.userStats });
  },

  invalidateRoutes: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.routes });
    queryClient.invalidateQueries({ queryKey: queryKeys.routeStats });
  },

  invalidateDrivers: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.drivers });
    queryClient.invalidateQueries({ queryKey: queryKeys.driverStats });
  },

  invalidateTrips: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.trips });
    queryClient.invalidateQueries({ queryKey: queryKeys.tripStats });
  },

  invalidateBookings: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
    queryClient.invalidateQueries({ queryKey: queryKeys.bookingStats });
  },

  invalidatePayments: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.payments });
    queryClient.invalidateQueries({ queryKey: queryKeys.paymentStats });
  },

  invalidateNotifications: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    queryClient.invalidateQueries({ queryKey: queryKeys.notificationStats });
  },

  invalidatePermissions: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: queryKeys.permissions });
  },

  // Prefetch data
  prefetchUsers: (queryClient: QueryClient) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.users,
      staleTime: cacheConfig.shortCacheTime,
    });
  },

  prefetchRoutes: (queryClient: QueryClient) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.routes,
      staleTime: cacheConfig.shortCacheTime,
    });
  },

  prefetchDrivers: (queryClient: QueryClient) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.drivers,
      staleTime: cacheConfig.shortCacheTime,
    });
  },

  prefetchTrips: (queryClient: QueryClient) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.trips,
      staleTime: cacheConfig.realTimeCacheTime,
    });
  },

  prefetchBookings: (queryClient: QueryClient) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.bookings,
      staleTime: cacheConfig.realTimeCacheTime,
    });
  },

  prefetchNotifications: (queryClient: QueryClient) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.notifications,
      staleTime: cacheConfig.realTimeCacheTime,
    });
  },

  // Optimistic updates
  optimisticUpdateUser: (
    queryClient: QueryClient,
    userId: string,
    updateData: Record<string, unknown>
  ) => {
    queryClient.setQueryData(
      queryKeys.user(userId),
      (old: Record<string, unknown> | undefined) =>
        old ? { ...old, ...updateData } : updateData
    );
  },

  optimisticUpdateRoute: (
    queryClient: QueryClient,
    routeId: string,
    updateData: Record<string, unknown>
  ) => {
    queryClient.setQueryData(
      queryKeys.route(routeId),
      (old: Record<string, unknown> | undefined) =>
        old ? { ...old, ...updateData } : updateData
    );
  },

  optimisticUpdateDriver: (
    queryClient: QueryClient,
    driverId: string,
    updateData: Record<string, unknown>
  ) => {
    queryClient.setQueryData(
      queryKeys.driver(driverId),
      (old: Record<string, unknown> | undefined) =>
        old ? { ...old, ...updateData } : updateData
    );
  },

  optimisticUpdateTrip: (
    queryClient: QueryClient,
    tripId: string,
    updateData: Record<string, unknown>
  ) => {
    queryClient.setQueryData(
      queryKeys.trip(tripId),
      (old: Record<string, unknown> | undefined) =>
        old ? { ...old, ...updateData } : updateData
    );
  },

  optimisticUpdateBooking: (
    queryClient: QueryClient,
    bookingId: string,
    updateData: Record<string, unknown>
  ) => {
    queryClient.setQueryData(
      queryKeys.booking(bookingId),
      (old: Record<string, unknown> | undefined) =>
        old ? { ...old, ...updateData } : updateData
    );
  },

  optimisticUpdateNotification: (
    queryClient: QueryClient,
    notificationId: string,
    updateData: Record<string, unknown>
  ) => {
    queryClient.setQueryData(
      queryKeys.notification(notificationId),
      (old: Record<string, unknown> | undefined) =>
        old ? { ...old, ...updateData } : updateData
    );
  },

  // Remove from cache
  removeUser: (queryClient: QueryClient, userId: string) => {
    queryClient.removeQueries({ queryKey: queryKeys.user(userId) });
  },

  removeRoute: (queryClient: QueryClient, routeId: string) => {
    queryClient.removeQueries({ queryKey: queryKeys.route(routeId) });
  },

  removeDriver: (queryClient: QueryClient, driverId: string) => {
    queryClient.removeQueries({ queryKey: queryKeys.driver(driverId) });
  },

  removeTrip: (queryClient: QueryClient, tripId: string) => {
    queryClient.removeQueries({ queryKey: queryKeys.trip(tripId) });
  },

  removeBooking: (queryClient: QueryClient, bookingId: string) => {
    queryClient.removeQueries({ queryKey: queryKeys.booking(bookingId) });
  },

  removeNotification: (queryClient: QueryClient, notificationId: string) => {
    queryClient.removeQueries({
      queryKey: queryKeys.notification(notificationId),
    });
  },

  // Clear all cache
  clearCache: (queryClient: QueryClient) => {
    queryClient.clear();
  },

  // Clear expired cache entries
  clearExpiredCache: (queryClient: QueryClient) => {
    const cache = queryClient.getQueryCache();
    const now = Date.now();

    cache.getAll().forEach((query) => {
      if (
        query.state.dataUpdatedAt &&
        now - query.state.dataUpdatedAt > cacheConfig.defaultCacheTime
      ) {
        cache.remove(query);
      }
    });
  },
};

// Custom hooks for cache management
export function useCacheManager() {
  const queryClient = createQueryClient();

  return {
    queryClient,
    cacheHelpers,
    queryKeys,
    cacheConfig,
  };
}

// Background sync utilities
export const backgroundSync = {
  // Sync users in background
  syncUsers: (queryClient: QueryClient, interval: number = 60000) => {
    return setInterval(() => {
      queryClient.prefetchQuery({
        queryKey: queryKeys.users,
        staleTime: cacheConfig.shortCacheTime,
      });
    }, interval);
  },

  // sync trips in background (more frequent due to real-time nature)
  syncTrips: (queryClient: QueryClient, interval: number = 30000) => {
    return setInterval(() => {
      queryClient.prefetchQuery({
        queryKey: queryKeys.trips,
        staleTime: cacheConfig.realTimeCacheTime,
      });
    }, interval);
  },

  // sync notifications in background (very frequent)
  syncNotifications: (queryClient: QueryClient, interval: number = 15000) => {
    return setInterval(() => {
      queryClient.prefetchQuery({
        queryKey: queryKeys.notifications,
        staleTime: cacheConfig.realTimeCacheTime,
      });
    }, interval);
  },
};

// Cache persistence utilities
interface SerializedQuery {
  queryKey: readonly unknown[];
  state: {
    data: unknown;
    dataUpdatedAt: number;
    dataUpdateCount: number;
  };
}

interface PartialQueryOptions {
  queryKey: readonly unknown[];
  data?: unknown;
  dataUpdatedAt?: number;
  dataUpdateCount?: number;
}

export const cachePersistence = {
  // Save cache to localStorage
  saveToLocalStorage: (
    queryClient: QueryClient,
    key: string = "react-query-cache"
  ) => {
    if (typeof window !== "undefined") {
      const cache = queryClient.getQueryCache().getAll();
      const serializableCache = cache.map((query) => ({
        queryKey: query.queryKey,
        state: {
          data: query.state.data,
          dataUpdatedAt: query.state.dataUpdatedAt,
          dataUpdateCount: query.state.dataUpdateCount,
        },
      }));

      try {
        localStorage.setItem(key, JSON.stringify(serializableCache));
      } catch (error) {
        console.warn("Failed to save cache to localStorage:", error);
      }
    }
  },

  // Load cache from localStorage
  loadFromLocalStorage: (
    queryClient: QueryClient,
    key: string = "react-query-cache"
  ) => {
    if (typeof window !== "undefined") {
      try {
        const savedCache = localStorage.getItem(key);
        if (savedCache) {
          const cache = JSON.parse(savedCache);
          const queryCache = queryClient.getQueryCache();

          cache.forEach((query: SerializedQuery) => {
            // Note: The saved state is partial and doesn't include all required properties for QueryOptions.
            // For proper cache persistence, consider using TanStack Query's dehydrate/hydrate utilities.
            queryCache.build(queryClient, {
              queryKey: query.queryKey,
              ...query.state,
            } as PartialQueryOptions);
          });
        }
      } catch (error) {
        console.warn("Failed to load cache from localStorage:", error);
      }
    }
  },

  // Clear cache from localStorage
  clearFromLocalStorage: (key: string = "react-query-cache") => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.warn("Failed to clear cache from localStorage:", error);
      }
    }
  },
};
