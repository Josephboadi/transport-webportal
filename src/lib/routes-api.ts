import { ApiResponse, PaginationQuery, Route } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

export async function getRoutesClient(
  query?: PaginationQuery
): Promise<ApiResponse<Route[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await axios.get<ApiResponse<Route[]>>(
      `${API_GATEWAY_URL}/routes?${params.toString()}`,
      {
        withCredentials: true,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching routes:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_ROUTES_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch routes",
      },
    };
  }
}

export async function getRouteClient(id: string): Promise<ApiResponse<Route>> {
  try {
    const response = await axios.get<ApiResponse<Route>>(
      `${API_GATEWAY_URL}/routes/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching route:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_ROUTE_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch route",
      },
    };
  }
}

export async function createRouteClient(
  routeData: Partial<Route>
): Promise<ApiResponse<Route>> {
  try {
    const response = await axios.post<ApiResponse<Route>>(
      `${API_GATEWAY_URL}/routes`,
      routeData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error creating route:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "CREATE_ROUTE_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to create route",
      },
    };
  }
}

export async function updateRouteClient(
  id: string,
  routeData: Partial<Route>
): Promise<ApiResponse<Route>> {
  try {
    const response = await axios.put<ApiResponse<Route>>(
      `${API_GATEWAY_URL}/routes/${id}`,
      routeData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating route:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "UPDATE_ROUTE_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to update route",
      },
    };
  }
}

export async function deleteRouteClient(
  id: string
): Promise<ApiResponse<void>> {
  try {
    const response = await axios.delete<ApiResponse<void>>(
      `${API_GATEWAY_URL}/routes/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting route:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "DELETE_ROUTE_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to delete route",
      },
    };
  }
}

export async function toggleRouteStatusClient(
  id: string,
  isActive: boolean
): Promise<ApiResponse<Route>> {
  try {
    const response = await axios.patch<ApiResponse<Route>>(
      `${API_GATEWAY_URL}/routes/${id}/status`,
      { isActive },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error toggling route status:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "TOGGLE_ROUTE_STATUS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to toggle route status",
      },
    };
  }
}
