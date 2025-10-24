import {
  createUserClient,
  deleteUserClient,
  fetchUsersClient,
  FetchUsersParams,
  getUserByIdClient,
  updateUserClient,
  UserSearchFilters,
} from "@/lib/users-api";
import { CreateUserForm, UpdateUserForm, User } from "@/types/backend";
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
export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (params: FetchUsersParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

// Hook for fetching users with pagination, search, and filters
export function useUsers(
  params: FetchUsersParams = {},
  options?: Omit<
    UseQueryOptions<
      { data: User[]; meta?: PaginationMeta },
      Error,
      { data: User[]; meta?: PaginationMeta }
    >,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: async () => {
      const result = await fetchUsersClient(params);
      if (result.error) {
        throw new Error(result.error);
      }
      return { data: result.data || [], meta: result.meta };
    },
    ...options,
  });
}

// Hook for fetching a single user
export function useUser(
  id: string,
  options?: Omit<UseQueryOptions<User, Error, User>, "queryKey" | "queryFn">
) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: async () => {
      const result = await getUserByIdClient(id);
      if (result.error) {
        throw new Error(result.error);
      }
      if (!result.data) {
        throw new Error("User not found");
      }
      return result.data;
    },
    enabled: !!id,
    ...options,
  });
}

// Hook for creating a user
export function useCreateUser(
  options?: UseMutationOptions<User, Error, CreateUserForm>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateUserForm) => {
      const result = await createUserClient(data);
      if (result.error) {
        throw new Error(result.error);
      }
      if (!result.data) {
        throw new Error("Failed to create user");
      }
      return result.data;
    },
    onSuccess: (newUser) => {
      // Invalidate and refetch users list
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });

      // Optionally add the new user to the cache
      queryClient.setQueryData(userKeys.detail(newUser.id), newUser);
    },
    ...options,
  });
}

// Hook for updating a user
export function useUpdateUser(
  options?: UseMutationOptions<
    User,
    Error,
    { id: string; data: UpdateUserForm }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateUserForm }) => {
      const result = await updateUserClient(id, data);
      if (result.error) {
        throw new Error(result.error);
      }
      if (!result.data) {
        throw new Error("Failed to update user");
      }
      return result.data;
    },
    onSuccess: (updatedUser) => {
      // Update the user in the cache
      queryClient.setQueryData(userKeys.detail(updatedUser.id), updatedUser);

      // Invalidate users list to refetch
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    ...options,
  });
}

// Hook for deleting a user
export function useDeleteUser(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteUserClient(id);
      if (result.error) {
        throw new Error(result.error);
      }
    },
    onSuccess: () => {
      // Invalidate users list to refetch
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    ...options,
  });
}

// Utility hook for user search and filters
export function useUserFilters() {
  // This could be enhanced with local state management for filters
  // For now, it's a simple utility hook
  return {
    defaultFilters: {} as UserSearchFilters,
    defaultPagination: {
      page: 1,
      limit: 10,
      sortBy: "createdAt",
      sortOrder: "desc" as const,
    } as FetchUsersParams,
  };
}
