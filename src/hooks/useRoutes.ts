import {
  createRouteClient,
  deleteRouteClient,
  getRouteClient,
  getRoutesClient,
  toggleRouteStatusClient,
  updateRouteClient,
} from "@/lib/routes-api";
import { CreateRouteForm, Route, UpdateRouteForm } from "@/types/backend";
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

interface FetchRoutesParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: Record<string, unknown>;
}

// Query keys
export const routeKeys = {
  all: ["routes"] as const,
  lists: () => [...routeKeys.all, "list"] as const,
  list: (params: FetchRoutesParams) => [...routeKeys.lists(), params] as const,
  details: () => [...routeKeys.all, "detail"] as const,
  detail: (id: string) => [...routeKeys.details(), id] as const,
};

// Hook for fetching routes with pagination, search, and filters
export function useRoutes(
  params: FetchRoutesParams = {},
  options?: Omit<
    UseQueryOptions<
      { data: Route[]; meta?: PaginationMeta },
      Error,
      { data: Route[]; meta?: PaginationMeta }
    >,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: routeKeys.list(params),
    queryFn: async () => {
      const result = await getRoutesClient(params);
      console.log(
        "route result===============================================, ",
        result
      );
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch routes");
      }
      return { data: result.data || [], meta: result.meta };
    },
    ...options,
  });
}

// Hook for fetching a single route
export function useRoute(
  id: string,
  options?: Omit<UseQueryOptions<Route, Error, Route>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: routeKeys.detail(id),
    queryFn: async () => {
      const result = await getRouteClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch route");
      }
      if (!result.data) {
        throw new Error("Route not found");
      }
      return result.data;
    },
    enabled: !!id,
    ...options,
  });
}

// Hook for creating a route
export function useCreateRoute(
  options?: UseMutationOptions<Route, Error, CreateRouteForm>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateRouteForm) => {
      const result = await createRouteClient(data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to create route");
      }
      if (!result.data) {
        throw new Error("Failed to create route");
      }
      return result.data;
    },
    onSuccess: (newRoute) => {
      // Invalidate and refetch routes list
      queryClient.invalidateQueries({ queryKey: routeKeys.lists() });

      // Optionally add the new route to the cache
      queryClient.setQueryData(routeKeys.detail(newRoute.id), newRoute);
    },
    ...options,
  });
}

// Hook for updating a route
export function useUpdateRoute(
  options?: UseMutationOptions<
    Route,
    Error,
    { id: string; data: UpdateRouteForm }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateRouteForm }) => {
      const result = await updateRouteClient(id, data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to update route");
      }
      if (!result.data) {
        throw new Error("Failed to update route");
      }
      return result.data;
    },
    onSuccess: (updatedRoute) => {
      // Update the route in the cache
      queryClient.setQueryData(routeKeys.detail(updatedRoute.id), updatedRoute);

      // Invalidate routes list to refetch
      queryClient.invalidateQueries({ queryKey: routeKeys.lists() });
    },
    ...options,
  });
}

// Hook for deleting a route
export function useDeleteRoute(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteRouteClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to delete route");
      }
    },
    onSuccess: () => {
      // Invalidate routes list to refetch
      queryClient.invalidateQueries({ queryKey: routeKeys.lists() });
    },
    ...options,
  });
}

// Hook for toggling route status
export function useToggleRouteStatus(
  options?: UseMutationOptions<Route, Error, { id: string; isActive: boolean }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const result = await toggleRouteStatusClient(id, isActive);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to toggle route status"
        );
      }
      if (!result.data) {
        throw new Error("Failed to toggle route status");
      }
      return result.data;
    },
    onSuccess: (updatedRoute) => {
      // Update the route in the cache
      queryClient.setQueryData(routeKeys.detail(updatedRoute.id), updatedRoute);

      // Invalidate routes list to refetch
      queryClient.invalidateQueries({ queryKey: routeKeys.lists() });
    },
    ...options,
  });
}

// Utility hook for route search and filters
export function useRouteFilters() {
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
