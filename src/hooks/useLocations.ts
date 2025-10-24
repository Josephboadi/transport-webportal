import {
  createLocationClient,
  deleteLocationClient,
  fetchLocationsClient,
  FetchLocationsParams,
  getLocationByIdClient,
  LocationSearchFilters,
  updateLocationClient,
} from "@/lib/locations-api";
import {
  CreateLocationForm,
  Location,
  UpdateLocationForm,
} from "@/types/backend";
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

// Query keys
export const locationKeys = {
  all: ["locations"] as const,
  lists: () => [...locationKeys.all, "list"] as const,
  list: (params: FetchLocationsParams) =>
    [...locationKeys.lists(), params] as const,
  details: () => [...locationKeys.all, "detail"] as const,
  detail: (id: string) => [...locationKeys.details(), id] as const,
};

// Hook for fetching locations with pagination, search, and filters
export function useLocations(
  params: FetchLocationsParams = {},
  options?: Omit<
    UseQueryOptions<
      { data: Location[]; meta?: PaginationMeta },
      Error,
      { data: Location[]; meta?: PaginationMeta }
    >,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: locationKeys.list(params),
    queryFn: async () => {
      const result = await fetchLocationsClient(params);
      if (result.error) {
        throw new Error(result.error);
      }
      return { data: result.data || [], meta: result.meta };
    },
    ...options,
  });
}

// Hook for fetching a single location
export function useLocation(
  id: string,
  options?: Omit<
    UseQueryOptions<Location, Error, Location>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: locationKeys.detail(id),
    queryFn: async () => {
      const result = await getLocationByIdClient(id);
      if (result.error) {
        throw new Error(result.error);
      }
      if (!result.data) {
        throw new Error("Location not found");
      }
      return result.data;
    },
    enabled: !!id,
    ...options,
  });
}

// Hook for creating a location
export function useCreateLocation(
  options?: UseMutationOptions<Location, Error, CreateLocationForm>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateLocationForm) => {
      const result = await createLocationClient(data);
      if (result.error) {
        throw new Error(result.error);
      }
      if (!result.data) {
        throw new Error("Failed to create location");
      }
      return result.data;
    },
    onSuccess: (newLocation) => {
      // Invalidate and refetch locations list
      queryClient.invalidateQueries({ queryKey: locationKeys.lists() });

      // Optionally add the new location to the cache
      queryClient.setQueryData(
        locationKeys.detail(newLocation.id),
        newLocation
      );
    },
    ...options,
  });
}

// Hook for updating a location
export function useUpdateLocation(
  options?: UseMutationOptions<
    Location,
    Error,
    { id: string; data: UpdateLocationForm }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateLocationForm;
    }) => {
      const result = await updateLocationClient(id, data);
      if (result.error) {
        throw new Error(result.error);
      }
      if (!result.data) {
        throw new Error("Failed to update location");
      }
      return result.data;
    },
    onSuccess: (updatedLocation) => {
      // Update the location in the cache
      queryClient.setQueryData(
        locationKeys.detail(updatedLocation.id),
        updatedLocation
      );

      // Invalidate locations list to refetch
      queryClient.invalidateQueries({ queryKey: locationKeys.lists() });
    },
    ...options,
  });
}

// Hook for deleting a location
export function useDeleteLocation(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteLocationClient(id);
      if (result.error) {
        throw new Error(result.error);
      }
    },
    onSuccess: () => {
      // Invalidate locations list to refetch
      queryClient.invalidateQueries({ queryKey: locationKeys.lists() });
    },
    ...options,
  });
}

// Utility hook for location search and filters
export function useLocationFilters() {
  // This could be enhanced with local state management for filters
  // For now, it's a simple utility hook
  return {
    defaultFilters: {} as LocationSearchFilters,
    defaultPagination: {
      page: 1,
      limit: 10,
      sortBy: "createdAt",
      sortOrder: "desc" as const,
    } as FetchLocationsParams,
  };
}
