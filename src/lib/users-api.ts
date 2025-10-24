import {
  ApiResponse,
  CreateUserForm,
  UpdateUserForm,
  User,
} from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

export interface FetchUsersParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: UserSearchFilters;
}

export interface UserSearchFilters {
  status?: string;
  userType?: string;
  search?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
}

export async function fetchUsersClient(params: FetchUsersParams = {}) {
  try {
    const queryParams = new URLSearchParams();

    // Build query parameters
    // ✅ Ensure numeric values for pagination
    if (params.page !== undefined) {
      const page = parseInt(params.page as unknown as string, 10);
      if (!isNaN(page)) queryParams.append("page", page.toString());
    }

    if (params.limit !== undefined) {
      const limit = parseInt(params.limit as unknown as string, 10);
      if (!isNaN(limit)) queryParams.append("limit", limit.toString());
    }
    // if (params.page) queryParams.append("page", params.page.toString());
    // if (params.limit) queryParams.append("limit", params.limit.toString());
    if (params.sortBy) queryParams.append("sortBy", params.sortBy);
    if (params.sortOrder) queryParams.append("sortOrder", params.sortOrder);
    if (params.filters?.status)
      queryParams.append("status", params.filters.status);
    if (params.filters?.userType)
      queryParams.append("userType", params.filters.userType);
    if (params.filters?.search)
      queryParams.append("search", params.filters.search);
    if (params.filters?.emailVerified !== undefined)
      queryParams.append(
        "emailVerified",
        params.filters.emailVerified.toString()
      );
    if (params.filters?.phoneVerified !== undefined)
      queryParams.append(
        "phoneVerified",
        params.filters.phoneVerified.toString()
      );
    if (params.filters?.dateFrom)
      queryParams.append("dateFrom", params.filters.dateFrom.toISOString());
    if (params.filters?.dateTo)
      queryParams.append("dateTo", params.filters.dateTo.toISOString());

    const response = await axios.get<
      ApiResponse<{
        users: User[];
        meta: {
          page?: number;
          limit?: number;
          total?: number;
          totalPages?: number;
        };
      }>
    >(`${API_GATEWAY_URL}/users?${queryParams.toString()}`, {
      withCredentials: true,
    });

    if (response.data.success) {
      return {
        data: response.data.data?.users || [],
        meta: response.data.data?.meta,
      };
    } else {
      return { error: response.data.error?.message || "Failed to fetch users" };
    }
  } catch (error: unknown) {
    console.error("Fetch users error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function getUserByIdClient(id: string) {
  try {
    const response = await axios.get<ApiResponse<User>>(
      `${API_GATEWAY_URL}/users/${id}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success) {
      return { data: response.data.data };
    } else {
      return { error: response.data.error?.message || "Failed to fetch user" };
    }
  } catch (error: unknown) {
    console.error("Get user error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function createUserClient(data: CreateUserForm) {
  try {
    const response = await axios.post<ApiResponse<User>>(
      `${API_GATEWAY_URL}/users`,
      data,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.success) {
      return { data: response.data.data };
    } else {
      return { error: response.data.error?.message || "Failed to create user" };
    }
  } catch (error: unknown) {
    console.error("Create user error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function updateUserClient(id: string, data: UpdateUserForm) {
  try {
    const response = await axios.put<ApiResponse<User>>(
      `${API_GATEWAY_URL}/users/${id}/status`,
      data,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.success) {
      return { data: response.data.data };
    } else {
      return { error: response.data.error?.message || "Failed to update user" };
    }
  } catch (error: unknown) {
    console.error("Update user error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function deleteUserClient(id: string) {
  try {
    const response = await axios.delete<ApiResponse<{ message: string }>>(
      `${API_GATEWAY_URL}/users/${id}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success) {
      return { data: response.data.data };
    } else {
      return { error: response.data.error?.message || "Failed to delete user" };
    }
  } catch (error: unknown) {
    console.error("Delete user error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function resetUserPasswordClient(
  userId: string,
  options: { newPassword?: string; generateTemporary?: boolean } = {}
) {
  try {
    const response = await axios.post<
      ApiResponse<{ message: string; temporaryPassword?: string }>
    >(`${API_GATEWAY_URL}/users/${userId}/reset-password`, options, {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.data.success) {
      return { success: true, data: response.data.data };
    } else {
      return {
        error: response.data.error?.message || "Failed to reset password",
      };
    }
  } catch (error: unknown) {
    console.error("Reset password error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}
