import {
  ApiResponse,
  CreateLocationForm,
  Location,
  PaginationQuery,
  UpdateLocationForm,
} from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

// Helper function to get session ID from cookies
function getSessionIdFromCookies(): string | null {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split("=");
    if (name === "transport-session" || name === "session") {
      return value;
    }
  }
  return null;
}

// Helper function to get headers with session
function getHeaders() {
  const sessionId = getSessionIdFromCookies();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (sessionId) {
    headers["X-Session-ID"] = sessionId;
  }
  return headers;
}

export interface LocationSearchFilters {
  search?: string;
  locationType?: string;
  isActive?: boolean;
  latitude?: number;
  longitude?: number;
  radius?: number; // in kilometers
  dateFrom?: string;
  dateTo?: string;
}

export interface FetchLocationsParams extends PaginationQuery {
  filters?: LocationSearchFilters;
}

export async function fetchLocationsClient(params: FetchLocationsParams = {}) {
  try {
    const {
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "desc",
      filters = {},
    } = params;

    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      sortBy,
      sortOrder,
      ...Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== undefined)
      ),
    });

    const response = await axios.get(
      `${API_GATEWAY_URL}/locations?${queryParams}`,
      {
        withCredentials: true,
      }
    );

    console.log(
      "Locations response================================, ",
      response
    );

    if (response.data.success) {
      return {
        success: true,
        data: response.data.data.locations || [],
        meta: response.data.data.meta,
      };
    } else {
      return {
        error: response.data.error?.message || "Failed to fetch locations",
      };
    }
  } catch (error: unknown) {
    console.error("Fetch locations error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function getLocationByIdClient(id: string) {
  try {
    const response = await axios.get<ApiResponse<Location>>(
      `${API_GATEWAY_URL}/locations/${id}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return { success: true, data: response.data.data };
    } else {
      return {
        error: response.data.error?.message || "Failed to fetch location",
      };
    }
  } catch (error: unknown) {
    console.error("Get location by ID error:", error);
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        return { error: "Location not found" };
      }
      if (error.response?.data?.error) {
        return { error: error.response.data.error.message };
      }
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function createLocationClient(formData: CreateLocationForm) {
  try {
    const response = await axios.post<ApiResponse<Location>>(
      `${API_GATEWAY_URL}/locations`,
      formData,
      {
        headers: getHeaders(),
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return { success: true, data: response.data.data };
    } else {
      return {
        error: response.data.error?.message || "Failed to create location",
      };
    }
  } catch (error: unknown) {
    console.error("Create location error:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { error: error.response.data.error.message };
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function updateLocationClient(
  id: string,
  formData: UpdateLocationForm
) {
  try {
    const response = await axios.put<ApiResponse<Location>>(
      `${API_GATEWAY_URL}/locations/${id}`,
      formData,
      {
        headers: getHeaders(),
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return { success: true, data: response.data.data };
    } else {
      return {
        error: response.data.error?.message || "Failed to update location",
      };
    }
  } catch (error: unknown) {
    console.error("Update location error:", error);
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        return { error: "Location not found" };
      }
      if (error.response?.data?.error) {
        return { error: error.response.data.error.message };
      }
    }
    return { error: "An unexpected error occurred" };
  }
}

export async function deleteLocationClient(id: string) {
  try {
    const response = await axios.delete<ApiResponse<null>>(
      `${API_GATEWAY_URL}/locations/${id}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success) {
      return { success: true };
    } else {
      return {
        error: response.data.error?.message || "Failed to delete location",
      };
    }
  } catch (error: unknown) {
    console.error("Delete location error:", error);
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        return { error: "Location not found" };
      }
      if (error.response?.data?.error) {
        return { error: error.response.data.error.message };
      }
    }
    return { error: "An unexpected error occurred" };
  }
}
