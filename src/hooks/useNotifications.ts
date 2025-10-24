import {
  createNotificationClient,
  deleteNotificationClient,
  getNotificationClient,
  getNotificationsClient,
  getNotificationStatsClient,
  markAllAsReadClient,
  markAsReadClient,
  sendBulkNotificationClient,
} from "@/lib/notifications-api";
import {
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";

// Notification type based on the API response
interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

// Create notification data type
interface CreateNotificationData {
  userId?: string;
  title: string;
  message: string;
  type: string;
  isGlobal?: boolean;
}

// Notification stats type
interface NotificationStats {
  totalNotifications: number;
  unreadNotifications: number;
  sentToday: number;
  sentThisWeek: number;
  sentThisMonth: number;
}

// Bulk notification data type
interface BulkNotificationData {
  title: string;
  message: string;
  type: string;
  userIds?: string[];
  isGlobal?: boolean;
}

interface PaginationMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

interface FetchNotificationsParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: Record<string, unknown>;
}

// Query keys
export const notificationKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationKeys.all, "list"] as const,
  list: (params: FetchNotificationsParams) =>
    [...notificationKeys.lists(), params] as const,
  details: () => [...notificationKeys.all, "detail"] as const,
  detail: (id: string) => [...notificationKeys.details(), id] as const,
  stats: () => [...notificationKeys.all, "stats"] as const,
};

// Hook for fetching notifications with pagination, search, and filters
export function useNotifications(
  params: FetchNotificationsParams = {},
  options?: Omit<
    UseQueryOptions<
      { data: Notification[]; meta?: PaginationMeta },
      Error,
      { data: Notification[]; meta?: PaginationMeta }
    >,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: async () => {
      const result = await getNotificationsClient(params);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to fetch notifications"
        );
      }
      return { data: result.data || [], meta: result.meta };
    },
    ...options,
  });
}

// Hook for fetching a single notification
export function useNotification(
  id: string,
  options?: Omit<
    UseQueryOptions<Notification, Error, Notification>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: notificationKeys.detail(id),
    queryFn: async () => {
      const result = await getNotificationClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch notification");
      }
      if (!result.data) {
        throw new Error("Notification not found");
      }
      return result.data;
    },
    enabled: !!id,
    ...options,
  });
}

// Hook for fetching notification stats
export function useNotificationStats(
  options?: Omit<
    UseQueryOptions<NotificationStats, Error, NotificationStats>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: notificationKeys.stats(),
    queryFn: async () => {
      const result = await getNotificationStatsClient();
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to fetch notification stats"
        );
      }
      if (!result.data) {
        throw new Error("No notification stats data available");
      }
      return result.data;
    },
    ...options,
  });
}

// Hook for creating a notification
export function useCreateNotification(
  options?: UseMutationOptions<Notification, Error, CreateNotificationData>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateNotificationData) => {
      const result = await createNotificationClient(data);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to create notification"
        );
      }
      if (!result.data) {
        throw new Error("Failed to create notification");
      }
      return result.data;
    },
    onSuccess: (newNotification) => {
      // Invalidate notifications list to refetch
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });

      // Invalidate notification stats
      queryClient.invalidateQueries({ queryKey: notificationKeys.stats() });
    },
    ...options,
  });
}

// Hook for marking notification as read
export function useMarkAsRead(
  options?: UseMutationOptions<Notification, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await markAsReadClient(id);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to mark notification as read"
        );
      }
      if (!result.data) {
        throw new Error("Failed to mark notification as read");
      }
      return result.data;
    },
    onSuccess: (updatedNotification) => {
      // Update the notification in the cache
      queryClient.setQueryData(
        notificationKeys.detail(updatedNotification.id),
        updatedNotification
      );

      // Invalidate notifications list to refetch
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });

      // Invalidate notification stats
      queryClient.invalidateQueries({ queryKey: notificationKeys.stats() });
    },
    ...options,
  });
}

// Hook for marking all notifications as read
export function useMarkAllAsRead(
  options?: UseMutationOptions<void, Error, string | undefined>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId?: string) => {
      const result = await markAllAsReadClient(userId);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to mark all notifications as read"
        );
      }
      return;
    },
    onSuccess: () => {
      // Invalidate notifications list to refetch
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });

      // Invalidate notification stats
      queryClient.invalidateQueries({ queryKey: notificationKeys.stats() });
    },
    ...options,
  });
}

// Hook for deleting a notification
export function useDeleteNotification(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteNotificationClient(id);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to delete notification"
        );
      }
      return;
    },
    onSuccess: (_, deletedId) => {
      // Remove the notification from the cache
      queryClient.removeQueries({
        queryKey: notificationKeys.detail(deletedId),
      });

      // Invalidate notifications list to refetch
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });

      // Invalidate notification stats
      queryClient.invalidateQueries({ queryKey: notificationKeys.stats() });
    },
    ...options,
  });
}

// Hook for sending bulk notifications
export function useSendBulkNotification(
  options?: UseMutationOptions<Notification[], Error, BulkNotificationData>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: BulkNotificationData) => {
      const result = await sendBulkNotificationClient(data);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to send bulk notification"
        );
      }
      if (!result.data) {
        throw new Error("Failed to send bulk notification");
      }
      return result.data;
    },
    onSuccess: () => {
      // Invalidate notifications list to refetch
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() });

      // Invalidate notification stats
      queryClient.invalidateQueries({ queryKey: notificationKeys.stats() });
    },
    ...options,
  });
}

// Utility hook for notification search and filters
export function useNotificationFilters() {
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
