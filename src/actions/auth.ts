"use server";

import api from "@/lib/api";
import { ApiResponse, SessionData, User } from "@/types/backend";
import axios from "axios";
// import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// interface LoginResponse extends ApiResponse<SessionData> {
//   sessionId?: string;
// }

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

export async function login(formData: FormData) {
  try {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !password) {
      return { error: "Email and password are required" };
    }

    const response = await api.post<ApiResponse<SessionData>>(`/login`, {
      email,
      password,
    });

    if (response.data.success && response.data.data) {
      // Store sessionId in cookies for server actions to access
      // const cookieStore = await cookies();
      // const sessionId = response.data.sessionId;
      // if (sessionId) {
      //   cookieStore.set("sessionId", sessionId, {
      //     httpOnly: true,
      //     secure: process.env.NODE_ENV === "production",
      //     sameSite: "lax",
      //     maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      //     path: "/",
      //   });
      //   console.log(`Session cookie set: ${sessionId}`);
      // }

      return { success: true, user: response.data.data };
    } else {
      return { error: response.data.error?.message || "Login failed" };
    }
  } catch (error: unknown) {
    console.error("Login error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function logout() {
  try {
    await axios.post(
      `${API_GATEWAY_URL}/auth/logout`,
      {},
      {
        withCredentials: true, // Send session cookie
      }
    );
  } catch (error: unknown) {
    console.error("Logout error:", error);
    // Continue with logout even if API call fails
  }

  // Clear any client-side cookies if needed
  // const cookieStore = await cookies();
  // cookieStore.delete("sessionId"); // API Gateway uses sessionId cookie

  redirect("/login");
}

export async function getSession(): Promise<SessionData | null> {
  try {
    // Get cookies from the request
    // const cookieStore = await cookies();
    // const sessionId = cookieStore.get("sessionId")?.value;

    // if (!sessionId) {
    //   console.log("No sessionId cookie found");
    //   return null;
    // }

    // console.log(`Found sessionId cookie: ${sessionId}`);
    console.log(`Making request to: ${API_GATEWAY_URL}/session`);

    // Send the sessionId as a header since server actions can't use withCredentials
    const response = await api.get(`/session`);

    if (response.data.success && response.data.data) {
      console.log("Session data retrieved successfully");
      console.log("Session data:", JSON.stringify(response.data.data, null, 2));
      return response.data.data;
    }

    console.log("Session request failed or returned no data");
    return null;
  } catch (error: unknown) {
    console.error("Get session error:", error);
    // Don't redirect here as this might be called during page load
    return null;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    // const cookieStore = await cookies();
    // const sessionId = cookieStore.get("sessionId")?.value;

    // if (!sessionId) {
    //   console.log("No sessionId cookie found for getCurrentUser");
    //   return null;
    // }

    // console.log(`Making getCurrentUser request with sessionId: ${sessionId}`);

    const response = await axios.get<ApiResponse<User>>(
      `${API_GATEWAY_URL}/users/me`,
      {
        // headers: {
        //   "x-session-id": sessionId,
        // },
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      console.log("Current user retrieved successfully", response.data.data);
      return response.data.data;
    }

    console.log("Get current user failed or returned no data");
    return null;
  } catch (error: unknown) {
    console.error("Get current user error:", error);
    return null;
  }
}

export async function forgotPassword(email: string) {
  try {
    const response = await axios.post<ApiResponse<{ message: string }>>(
      `${API_GATEWAY_URL}/auth/forgot-password`,
      { email },
      {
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

export async function resetPassword(data: {
  email: string;
  token: string;
  newPassword: string;
}) {
  try {
    const response = await axios.post<ApiResponse<{ message: string }>>(
      `${API_GATEWAY_URL}/auth/reset-password`,
      data,
      {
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
