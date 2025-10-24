import { ApiResponse, SessionData, User } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

export async function loginClient(credentials: {
  email: string;
  password: string;
}): Promise<ApiResponse<SessionData>> {
  try {
    const response = await axios.post<ApiResponse<SessionData>>(
      `${API_GATEWAY_URL}/login`,
      credentials,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error: unknown) {
    console.error("Login error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "LOGIN_ERROR",
        message: "An unexpected error occurred",
      },
    };
  }
}

export async function logoutClient() {
  try {
    await axios.post(
      `${API_GATEWAY_URL}/logout`,
      {},
      {
        withCredentials: true,
      }
    );
  } catch (error: unknown) {
    console.error("Logout error:", error);
    // Continue with logout even if API call fails
  }
}

export async function getSessionClient(): Promise<SessionData | null> {
  try {
    const response = await axios.get<ApiResponse<SessionData>>(
      `${API_GATEWAY_URL}/session`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return null;
  } catch (error: unknown) {
    // 401 is expected when not logged in, don't log it as an error
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return null;
    }
    console.error("Get session error:", error);
    return null;
  }
}

export async function getCurrentUserClient(): Promise<User | null> {
  try {
    const response = await axios.get<ApiResponse<User>>(
      `${API_GATEWAY_URL}/users/me`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return null;
  } catch (error: unknown) {
    // 401 is expected when not logged in, don't log it as an error
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return null;
    }
    console.error("Get current user error:", error);
    return null;
  }
}

export async function forgotPasswordClient(email: string) {
  try {
    const response = await axios.post<ApiResponse<{ message: string }>>(
      `${API_GATEWAY_URL}/forgot-password`,
      { email },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (response.data.success) {
      return { success: true, data: response.data.data };
    } else {
      return {
        error: response.data.error?.message || "Failed to send reset email",
      };
    }
  } catch (error: unknown) {
    console.error("Forgot password error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function resetPasswordClient(data: {
  email: string;
  token: string;
  newPassword: string;
}) {
  try {
    const response = await axios.post<ApiResponse<{ message: string }>>(
      `${API_GATEWAY_URL}/reset-password`,
      data,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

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
