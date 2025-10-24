"use server";

import api from "@/lib/api";
import { ApiResponse, PaginationQuery, Route } from "@/types/backend";

export async function getRoutes(
  query?: PaginationQuery
): Promise<ApiResponse<Route[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await api.get(`/routes?${params.toString()}`);
    console.log(
      "Route response=======================================, ",
      response
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching routes:", error);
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

export async function getRoute(id: string): Promise<ApiResponse<Route>> {
  try {
    const response = await api.get(`/routes/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching route:", error);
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

export async function createRoute(
  routeData: Partial<Route>
): Promise<ApiResponse<Route>> {
  try {
    const response = await api.post("/routes", routeData);
    return response.data;
  } catch (error) {
    console.error("Error creating route:", error);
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

export async function updateRoute(
  id: string,
  routeData: Partial<Route>
): Promise<ApiResponse<Route>> {
  try {
    const response = await api.put(`/routes/${id}`, routeData);
    return response.data;
  } catch (error) {
    console.error("Error updating route:", error);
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

export async function deleteRoute(id: string): Promise<ApiResponse<void>> {
  try {
    const response = await api.delete(`/routes/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting route:", error);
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

export async function toggleRouteStatus(
  id: string,
  isActive: boolean
): Promise<ApiResponse<Route>> {
  try {
    const response = await api.patch(`/routes/${id}/status`, { isActive });
    return response.data;
  } catch (error) {
    console.error("Error toggling route status:", error);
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
