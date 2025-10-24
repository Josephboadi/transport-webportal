import {
  createVehicleClient,
  deleteVehicleClient,
  fetchVehiclesClient,
  getVehicleByIdClient,
  updateVehicleClient,
} from "@/lib/vehicles-api";
import { Vehicle } from "@/types/backend";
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

export interface FetchVehiclesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// Query keys
export const vehicleKeys = {
  all: ["vehicles"] as const,
  lists: () => [...vehicleKeys.all, "list"] as const,
  list: (params: FetchVehiclesParams) =>
    [...vehicleKeys.lists(), params] as const,
  details: () => [...vehicleKeys.all, "detail"] as const,
  detail: (id: string) => [...vehicleKeys.details(), id] as const,
};

// Hook for fetching vehicles with pagination, search, and filters
export function useVehicles(
  params: FetchVehiclesParams = {},
  options?: Omit<
    UseQueryOptions<
      { data: Vehicle[]; meta?: PaginationMeta },
      Error,
      { data: Vehicle[]; meta?: PaginationMeta }
    >,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: vehicleKeys.list(params),
    queryFn: async () => {
      const result = await fetchVehiclesClient(params);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch vehicles");
      }
      return { data: result.data || [], meta: result.meta };
    },
    ...options,
  });
}

// Hook for fetching a single vehicle
export function useVehicle(
  id: string,
  options?: Omit<
    UseQueryOptions<Vehicle, Error, Vehicle>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: vehicleKeys.detail(id),
    queryFn: async () => {
      const result = await getVehicleByIdClient(id);
      console.log(
        "Single Vehicle Data============================================, ",
        result
      );
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch vehicle");
      }
      if (!result.data) {
        throw new Error("Vehicle not found");
      }
      return result.data;
    },
    enabled: !!id,
    ...options,
  });
}

// Hook for creating a vehicle
export function useCreateVehicle(
  options?: UseMutationOptions<
    Vehicle,
    Error,
    Omit<Vehicle, "id" | "createdAt" | "updatedAt">
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      data: Omit<Vehicle, "id" | "createdAt" | "updatedAt">
    ) => {
      const result = await createVehicleClient(data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to create vehicle");
      }
      if (!result.data) {
        throw new Error("Failed to create vehicle");
      }
      return result.data;
    },
    onSuccess: (newVehicle) => {
      // Invalidate and refetch vehicles list
      queryClient.invalidateQueries({ queryKey: vehicleKeys.lists() });

      // Optionally add the new vehicle to the cache
      queryClient.setQueryData(vehicleKeys.detail(newVehicle.id), newVehicle);
    },
    ...options,
  });
}

// Hook for updating a vehicle
export function useUpdateVehicle(
  options?: UseMutationOptions<
    Vehicle,
    Error,
    {
      id: string;
      data: Partial<Omit<Vehicle, "id" | "createdAt" | "updatedAt">>;
    }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Omit<Vehicle, "id" | "createdAt" | "updatedAt">>;
    }) => {
      const result = await updateVehicleClient(id, data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to update vehicle");
      }
      if (!result.data) {
        throw new Error("Failed to update vehicle");
      }
      return result.data;
    },
    onSuccess: (updatedVehicle) => {
      // Update the vehicle in the cache
      queryClient.setQueryData(
        vehicleKeys.detail(updatedVehicle.id),
        updatedVehicle
      );

      // Invalidate vehicles list to refetch
      queryClient.invalidateQueries({ queryKey: vehicleKeys.lists() });
    },
    ...options,
  });
}

// Hook for deleting a vehicle
export function useDeleteVehicle(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteVehicleClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to delete vehicle");
      }
      return result.data;
    },
    onSuccess: () => {
      // Invalidate vehicles list to refetch
      queryClient.invalidateQueries({ queryKey: vehicleKeys.lists() });
    },
    ...options,
  });
}

// Utility hook for vehicle search and filters
export function useVehicleFilters() {
  // This could be enhanced with local state management for filters
  // For now, it's a simple utility hook
  return {
    defaultFilters: {} as FetchVehiclesParams,
    defaultPagination: {
      page: 1,
      limit: 10,
      sortBy: "createdAt",
      sortOrder: "desc" as const,
    } as FetchVehiclesParams,
  };
}
