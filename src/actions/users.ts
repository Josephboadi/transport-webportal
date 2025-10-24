"use server";

import api from "@/lib/api";
import {
  ApiResponse,
  CreateUserForm,
  UpdateUserForm,
  User,
} from "@/types/backend";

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

export async function fetchUsers(params: FetchUsersParams = {}) {
  try {
    const queryParams = new URLSearchParams();

    // Build query parameters
    if (params.page) queryParams.append("page", params.page.toString());
    if (params.limit) queryParams.append("limit", params.limit.toString());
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

    const response = await api.get<
      ApiResponse<{
        users: User[];
        meta: {
          page?: number;
          limit?: number;
          total?: number;
          totalPages?: number;
        };
      }>
    >(`/users?${queryParams.toString()}`);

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
    if (error && typeof error === "object" && "response" in error) {
      const err = error as {
        response?: { data?: { error?: { message: string } } };
      };
      if (err.response?.data?.error) {
        return { error: err.response.data.error.message };
      }
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function getUserById(id: string) {
  try {
    const response = await api.get<ApiResponse<User>>(`/users/${id}`);

    if (response.data.success) {
      return { data: response.data.data };
    } else {
      return { error: response.data.error?.message || "Failed to fetch user" };
    }
  } catch (error: unknown) {
    console.error("Get user error:", error);
    if (error && typeof error === "object" && "response" in error) {
      const err = error as {
        response?: { data?: { error?: { message: string } } };
      };
      if (err.response?.data?.error) {
        return { error: err.response.data.error.message };
      }
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function createUser(data: CreateUserForm) {
  try {
    const response = await api.post<ApiResponse<User>>("/users", data);

    if (response.data.success) {
      return { data: response.data.data };
    } else {
      return { error: response.data.error?.message || "Failed to create user" };
    }
  } catch (error: unknown) {
    console.error("Create user error:", error);
    if (error && typeof error === "object" && "response" in error) {
      const err = error as {
        response?: { data?: { error?: { message: string } } };
      };
      if (err.response?.data?.error) {
        return { error: err.response.data.error.message };
      }
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function updateUser(id: string, data: UpdateUserForm) {
  try {
    const response = await api.put<ApiResponse<User>>(`/users/${id}`, data);

    if (response.data.success) {
      return { data: response.data.data };
    } else {
      return { error: response.data.error?.message || "Failed to update user" };
    }
  } catch (error: unknown) {
    console.error("Update user error:", error);
    if (error && typeof error === "object" && "response" in error) {
      const err = error as {
        response?: { data?: { error?: { message: string } } };
      };
      if (err.response?.data?.error) {
        return { error: err.response.data.error.message };
      }
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function deleteUser(id: string) {
  try {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/users/${id}`
    );

    if (response.data.success) {
      return { data: response.data.data };
    } else {
      return { error: response.data.error?.message || "Failed to delete user" };
    }
  } catch (error: unknown) {
    console.error("Delete user error:", error);
    if (error && typeof error === "object" && "response" in error) {
      const err = error as {
        response?: { data?: { error?: { message: string } } };
      };
      if (err.response?.data?.error) {
        return { error: err.response.data.error.message };
      }
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function resetUserPassword(
  userId: string,
  options: { newPassword?: string; generateTemporary?: boolean } = {}
) {
  try {
    const response = await api.post<
      ApiResponse<{ message: string; temporaryPassword?: string }>
    >(`/users/${userId}/reset-password`, options);

    if (response.data.success) {
      return { success: true, data: response.data.data };
    } else {
      return {
        error: response.data.error?.message || "Failed to reset password",
      };
    }
  } catch (error: unknown) {
    console.error("Reset password error:", error);
    if (error && typeof error === "object" && "response" in error) {
      const err = error as {
        response?: { data?: { error?: { message: string } } };
      };
      if (err.response?.data?.error) {
        return { error: err.response.data.error.message };
      }
    }
    return { error: "An unexpected error occurred" };
  }
}
