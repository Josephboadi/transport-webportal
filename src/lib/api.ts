import { ApiResponse } from "@/types/backend";
import axios, {
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

// const cookieStore = await cookies();
// const sessionId = cookieStore.get("sessionId")?.value;

// if (!sessionId) {
//   console.log("No sessionId cookie found");
//   return null;
// }
// Create axios instance with default configuration
const api: AxiosInstance = axios.create({
  baseURL: API_GATEWAY_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Important for session cookies
});

// Request interceptor to add any additional headers if needed
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add any additional headers here if needed
    // For example, CSRF tokens, API keys, etc.

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common response patterns
api.interceptors.response.use(
  (response: AxiosResponse) => {
    // Return the response data directly for successful responses
    return response;
  },
  (error) => {
    // Handle common error cases
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login or handle session expiry
      if (typeof window !== "undefined") {
        window.location.href = "/auth/login";
      }
    }

    if (error.response?.status === 403) {
      // Forbidden - handle permission errors
      console.error("Access forbidden:", error.response.data);
    }

    if (error.response?.status >= 500) {
      // Server errors
      console.error("Server error:", error.response.data);
    }

    return Promise.reject(error);
  }
);

// Helper functions for common API operations
export const apiHelpers = {
  // Generic GET request
  get: async <T>(url: string): Promise<ApiResponse<T>> => {
    const response = await api.get<ApiResponse<T>>(url);
    return response.data;
  },

  // Generic POST request
  post: async <T>(url: string, data?: unknown): Promise<ApiResponse<T>> => {
    const response = await api.post<ApiResponse<T>>(url, data);
    return response.data;
  },

  // Generic PUT request
  put: async <T>(url: string, data?: unknown): Promise<ApiResponse<T>> => {
    const response = await api.put<ApiResponse<T>>(url, data);
    return response.data;
  },

  // Generic DELETE request
  delete: async <T>(url: string): Promise<ApiResponse<T>> => {
    const response = await api.delete<ApiResponse<T>>(url);
    return response.data;
  },

  // Check if response is successful
  isSuccess: <T>(response: ApiResponse<T>): boolean => {
    return response.success === true;
  },

  // Get error message from response
  getErrorMessage: <T>(response: ApiResponse<T>): string => {
    return response.error?.message || "An unknown error occurred";
  },
};

export default api;
