"use server";

import api from "@/lib/api";
import { ApiResponse, PaginationQuery } from "@/types/backend";

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

export interface CreateNotificationData {
  userId?: string;
  title: string;
  message: string;
  type: string;
  isGlobal?: boolean;
}

export async function getNotifications(
  query?: PaginationQuery
): Promise<ApiResponse<Notification[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await api.get(`/notifications?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return {
      success: false,
      error: {
        code: "FETCH_NOTIFICATIONS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch notifications",
      },
    };
  }
}

export async function getNotification(
  id: string
): Promise<ApiResponse<Notification>> {
  try {
    const response = await api.get(`/notifications/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching notification:", error);
    return {
      success: false,
      error: {
        code: "FETCH_NOTIFICATION_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch notification",
      },
    };
  }
}

export async function createNotification(
  data: CreateNotificationData
): Promise<ApiResponse<Notification>> {
  try {
    const response = await api.post("/notifications", data);
    return response.data;
  } catch (error) {
    console.error("Error creating notification:", error);
    return {
      success: false,
      error: {
        code: "CREATE_NOTIFICATION_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to create notification",
      },
    };
  }
}

export async function markAsRead(
  id: string
): Promise<ApiResponse<Notification>> {
  try {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return {
      success: false,
      error: {
        code: "MARK_AS_READ_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to mark notification as read",
      },
    };
  }
}

export async function markAllAsRead(
  userId?: string
): Promise<ApiResponse<void>> {
  try {
    const response = await api.patch("/notifications/read-all", { userId });
    return response.data;
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    return {
      success: false,
      error: {
        code: "MARK_ALL_AS_READ_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to mark all notifications as read",
      },
    };
  }
}

export async function deleteNotification(
  id: string
): Promise<ApiResponse<void>> {
  try {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting notification:", error);
    return {
      success: false,
      error: {
        code: "DELETE_NOTIFICATION_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to delete notification",
      },
    };
  }
}

export async function sendBulkNotification(data: {
  title: string;
  message: string;
  type: string;
  userIds?: string[];
  isGlobal?: boolean;
}): Promise<ApiResponse<Notification[]>> {
  try {
    const response = await api.post("/notifications/bulk", data);
    return response.data;
  } catch (error) {
    console.error("Error sending bulk notification:", error);
    return {
      success: false,
      error: {
        code: "SEND_BULK_NOTIFICATION_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to send bulk notification",
      },
    };
  }
}

export async function getNotificationStats(): Promise<
  ApiResponse<{
    totalNotifications: number;
    unreadNotifications: number;
    sentToday: number;
    sentThisWeek: number;
    sentThisMonth: number;
  }>
> {
  try {
    const response = await api.get("/notifications/stats");
    return response.data;
  } catch (error) {
    console.error("Error fetching notification stats:", error);
    return {
      success: false,
      error: {
        code: "FETCH_NOTIFICATION_STATS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch notification stats",
      },
    };
  }
}
