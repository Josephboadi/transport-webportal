import {
  assignDriverClient,
  cancelTripClient,
  createTripClient,
  deleteTripClient,
  getTripClient,
  getTripsClient,
  updateTripClient,
  updateTripStatusClient,
} from "@/lib/trips-api";
import { CreateTripForm, Trip, UpdateTripForm } from "@/types/backend";
import {
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";

interface PaginationMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

interface FetchTripsParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: Record<string, unknown>;
}

// Query keys
export const tripKeys = {
  all: ["trips"] as const,
  lists: () => [...tripKeys.all, "list"] as const,
  list: (params: FetchTripsParams) => [...tripKeys.lists(), params] as const,
  details: () => [...tripKeys.all, "detail"] as const,
  detail: (id: string) => [...tripKeys.details(), id] as const,
};

// Hook for fetching trips with pagination, search, and filters
export function useTrips(
  params: FetchTripsParams = {},
  options?: Omit<
    UseQueryOptions<
      { data: Trip[]; meta?: PaginationMeta },
      Error,
      { data: Trip[]; meta?: PaginationMeta }
    >,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: tripKeys.list(params),
    queryFn: async () => {
      const result = await getTripsClient(params);
      console.log(
        "Trip result==============================================, ",
        result
      );
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch trips");
      }
      return { data: result.data || [], meta: result.meta };
    },
    ...options,
  });
}

// Hook for fetching a single trip
export function useTrip(
  id: string,
  options?: Omit<UseQueryOptions<Trip, Error, Trip>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: tripKeys.detail(id),
    queryFn: async () => {
      const result = await getTripClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch trip");
      }
      if (!result.data) {
        throw new Error("Trip not found");
      }
      return result.data;
    },
    enabled: !!id,
    ...options,
  });
}

// Hook for creating a trip
export function useCreateTrip(
  options?: UseMutationOptions<Trip, Error, CreateTripForm>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTripForm) => {
      const result = await createTripClient(data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to create trip");
      }
      if (!result.data) {
        throw new Error("Failed to create trip");
      }
      return result.data;
    },
    onSuccess: (newTrip) => {
      // Invalidate and refetch trips list
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });

      // Optionally add the new trip to the cache
      queryClient.setQueryData(tripKeys.detail(newTrip.id), newTrip);
    },
    ...options,
  });
}

// Hook for updating a trip
export function useUpdateTrip(
  options?: UseMutationOptions<
    Trip,
    Error,
    { id: string; data: UpdateTripForm }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTripForm }) => {
      const result = await updateTripClient(id, data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to update trip");
      }
      if (!result.data) {
        throw new Error("Failed to update trip");
      }
      return result.data;
    },
    onSuccess: (updatedTrip) => {
      // Update the trip in the cache
      queryClient.setQueryData(tripKeys.detail(updatedTrip.id), updatedTrip);

      // Invalidate trips list to refetch
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
    ...options,
  });
}

// Hook for deleting a trip
export function useDeleteTrip(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteTripClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to delete trip");
      }
    },
    onSuccess: () => {
      // Invalidate trips list to refetch
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
    ...options,
  });
}

// Hook for cancelling a trip
export function useCancelTrip(
  options?: UseMutationOptions<Trip, Error, { id: string; reason: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const result = await cancelTripClient(id, reason);
      if (result.error) {
        throw new Error(result.error.message || "Failed to cancel trip");
      }
      if (!result.data) {
        throw new Error("Failed to cancel trip");
      }
      return result.data;
    },
    onSuccess: (updatedTrip) => {
      // Update the trip in the cache
      queryClient.setQueryData(tripKeys.detail(updatedTrip.id), updatedTrip);

      // Invalidate trips list to refetch
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
    ...options,
  });
}

// Hook for assigning a driver to a trip
export function useAssignDriver(
  options?: UseMutationOptions<
    Trip,
    Error,
    { tripId: string; driverId: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      tripId,
      driverId,
    }: {
      tripId: string;
      driverId: string;
    }) => {
      const result = await assignDriverClient(tripId, driverId);
      if (result.error) {
        throw new Error(result.error.message || "Failed to assign driver");
      }
      if (!result.data) {
        throw new Error("Failed to assign driver");
      }
      return result.data;
    },
    onSuccess: (updatedTrip) => {
      // Update the trip in the cache
      queryClient.setQueryData(tripKeys.detail(updatedTrip.id), updatedTrip);

      // Invalidate trips list to refetch
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
    ...options,
  });
}

// Hook for updating trip status
export function useUpdateTripStatus(
  options?: UseMutationOptions<Trip, Error, { id: string; status: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const result = await updateTripStatusClient(id, status);
      if (result.error) {
        throw new Error(result.error.message || "Failed to update trip status");
      }
      if (!result.data) {
        throw new Error("Failed to update trip status");
      }
      return result.data;
    },
    onSuccess: (updatedTrip) => {
      // Update the trip in the cache
      queryClient.setQueryData(tripKeys.detail(updatedTrip.id), updatedTrip);

      // Invalidate trips list to refetch
      queryClient.invalidateQueries({ queryKey: tripKeys.lists() });
    },
    ...options,
  });
}

// Utility hook for trip search and filters
export function useTripFilters() {
  // This could be enhanced with local state management for filters
  // For now, it's a simple utility hook
  return {
    defaultFilters: {},
    defaultPagination: {
      page: 1,
      limit: 10,
      sortBy: "scheduledDate",
      sortOrder: "desc" as const,
    },
  };
}
