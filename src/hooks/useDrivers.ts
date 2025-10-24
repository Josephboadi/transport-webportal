import {
  assignVehicleClient,
  createDriverClient,
  deleteDriverClient,
  getDriverClient,
  getDriversClient,
  toggleDriverStatusClient,
  updateDriverClient,
} from "@/lib/drivers-api";
import { Driver, UpdateDriverForm } from "@/types/backend";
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

interface FetchDriversParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: Record<string, unknown>;
}

// Query keys
export const driverKeys = {
  all: ["drivers"] as const,
  lists: () => [...driverKeys.all, "list"] as const,
  list: (params: FetchDriversParams) =>
    [...driverKeys.lists(), params] as const,
  details: () => [...driverKeys.all, "detail"] as const,
  detail: (id: string) => [...driverKeys.details(), id] as const,
};

// Hook for fetching drivers with pagination, search, and filters
export function useDrivers(
  params: FetchDriversParams = {},
  options?: Omit<
    UseQueryOptions<
      { data: Driver[]; meta?: PaginationMeta },
      Error,
      { data: Driver[]; meta?: PaginationMeta }
    >,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: driverKeys.list(params),
    queryFn: async () => {
      const result = await getDriversClient(params);
      console.log(
        "driver result===============================================, ",
        result
      );
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch drivers");
      }
      return { data: result.data || [], meta: result.meta };
    },
    ...options,
  });
}

// Hook for fetching a single driver
export function useDriver(
  id: string,
  options?: Omit<UseQueryOptions<Driver, Error, Driver>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: driverKeys.detail(id),
    queryFn: async () => {
      const result = await getDriverClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch driver");
      }
      if (!result.data) {
        throw new Error("Driver not found");
      }
      return result.data;
    },
    enabled: !!id,
    ...options,
  });
}

// Hook for creating a driver
export function useCreateDriver(
  options?: UseMutationOptions<Driver, Error, Partial<Driver>>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<Driver>) => {
      const result = await createDriverClient(data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to create driver");
      }
      if (!result.data) {
        throw new Error("Failed to create driver");
      }
      return result.data;
    },
    onSuccess: (newDriver) => {
      // Invalidate and refetch drivers list
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });

      // Optionally add the new driver to the cache
      queryClient.setQueryData(driverKeys.detail(newDriver.id), newDriver);
    },
    ...options,
  });
}

// Hook for updating a driver
export function useUpdateDriver(
  options?: UseMutationOptions<
    Driver,
    Error,
    { id: string; data: UpdateDriverForm }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateDriverForm;
    }) => {
      const result = await updateDriverClient(id, data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to update driver");
      }
      if (!result.data) {
        throw new Error("Failed to update driver");
      }
      return result.data;
    },
    onSuccess: (updatedDriver) => {
      // Update the driver in the cache
      queryClient.setQueryData(
        driverKeys.detail(updatedDriver.id),
        updatedDriver
      );

      // Invalidate drivers list to refetch
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
    ...options,
  });
}

// Hook for deleting a driver
export function useDeleteDriver(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteDriverClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to delete driver");
      }
    },
    onSuccess: () => {
      // Invalidate drivers list to refetch
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
    ...options,
  });
}

// Hook for toggling driver status
export function useToggleDriverStatus(
  options?: UseMutationOptions<Driver, Error, { id: string; isActive: boolean }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const result = await toggleDriverStatusClient(id, isActive);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to toggle driver status"
        );
      }
      if (!result.data) {
        throw new Error("Failed to toggle driver status");
      }
      return result.data;
    },
    onSuccess: (updatedDriver) => {
      // Update the driver in the cache
      queryClient.setQueryData(
        driverKeys.detail(updatedDriver.id),
        updatedDriver
      );

      // Invalidate drivers list to refetch
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
    ...options,
  });
}

// Hook for assigning vehicle to driver
export function useAssignVehicle(
  options?: UseMutationOptions<
    Driver,
    Error,
    { driverId: string; vehicleId: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      driverId,
      vehicleId,
    }: {
      driverId: string;
      vehicleId: string;
    }) => {
      const result = await assignVehicleClient(driverId, vehicleId);
      if (result.error) {
        throw new Error(result.error.message || "Failed to assign vehicle");
      }
      if (!result.data) {
        throw new Error("Failed to assign vehicle");
      }
      return result.data;
    },
    onSuccess: (updatedDriver) => {
      // Update the driver in the cache
      queryClient.setQueryData(
        driverKeys.detail(updatedDriver.id),
        updatedDriver
      );

      // Invalidate drivers list to refetch
      queryClient.invalidateQueries({ queryKey: driverKeys.lists() });
    },
    ...options,
  });
}

// Utility hook for driver search and filters
export function useDriverFilters() {
  // This could be enhanced with local state management for filters
  // For now, it's a simple utility hook
  return {
    defaultFilters: {},
    defaultPagination: {
      page: 1,
      limit: 10,
      sortBy: "createdAt",
      sortOrder: "desc" as const,
    },
  };
}
