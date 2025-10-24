import { ApiResponse, PaginationQuery } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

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

export async function getNotificationsClient(
  query?: PaginationQuery
): Promise<ApiResponse<Notification[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await axios.get<ApiResponse<Notification[]>>(
      `${API_GATEWAY_URL}/notifications?${params.toString()}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching notifications:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function getNotificationClient(
  id: string
): Promise<ApiResponse<Notification>> {
  try {
    const response = await axios.get<ApiResponse<Notification>>(
      `${API_GATEWAY_URL}/notifications/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching notification:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function createNotificationClient(
  data: CreateNotificationData
): Promise<ApiResponse<Notification>> {
  try {
    const response = await axios.post<ApiResponse<Notification>>(
      `${API_GATEWAY_URL}/notifications`,
      data,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error creating notification:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function markAsReadClient(
  id: string
): Promise<ApiResponse<Notification>> {
  try {
    const response = await axios.patch<ApiResponse<Notification>>(
      `${API_GATEWAY_URL}/notifications/${id}/read`,
      {},
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function markAllAsReadClient(
  userId?: string
): Promise<ApiResponse<void>> {
  try {
    const response = await axios.patch<ApiResponse<void>>(
      `${API_GATEWAY_URL}/notifications/read-all`,
      { userId },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function deleteNotificationClient(
  id: string
): Promise<ApiResponse<void>> {
  try {
    const response = await axios.delete<ApiResponse<void>>(
      `${API_GATEWAY_URL}/notifications/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting notification:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function sendBulkNotificationClient(data: {
  title: string;
  message: string;
  type: string;
  userIds?: string[];
  isGlobal?: boolean;
}): Promise<ApiResponse<Notification[]>> {
  try {
    const response = await axios.post<ApiResponse<Notification[]>>(
      `${API_GATEWAY_URL}/notifications/bulk`,
      data,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error sending bulk notification:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function getNotificationStatsClient(): Promise<
  ApiResponse<{
    totalNotifications: number;
    unreadNotifications: number;
    sentToday: number;
    sentThisWeek: number;
    sentThisMonth: number;
  }>
> {
  try {
    const response = await axios.get<
      ApiResponse<{
        totalNotifications: number;
        unreadNotifications: number;
        sentToday: number;
        sentThisWeek: number;
        sentThisMonth: number;
      }>
    >(`${API_GATEWAY_URL}/notifications/stats`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching notification stats:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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
