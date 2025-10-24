"use server";

import api from "@/lib/api";
import { ApiResponse, PaginationQuery, Trip } from "@/types/backend";

export async function getTrips(
  query?: PaginationQuery
): Promise<ApiResponse<Trip[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await api.get(`/trips?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching trips:", error);
    return {
      success: false,
      error: {
        code: "FETCH_TRIPS_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch trips",
      },
    };
  }
}

export async function getTrip(id: string): Promise<ApiResponse<Trip>> {
  try {
    const response = await api.get(`/trips/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching trip:", error);
    return {
      success: false,
      error: {
        code: "FETCH_TRIP_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch trip",
      },
    };
  }
}

export async function createTrip(
  tripData: Partial<Trip>
): Promise<ApiResponse<Trip>> {
  try {
    const response = await api.post("/trips", tripData);
    return response.data;
  } catch (error) {
    console.error("Error creating trip:", error);
    return {
      success: false,
      error: {
        code: "CREATE_TRIP_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to create trip",
      },
    };
  }
}

export async function updateTrip(
  id: string,
  tripData: Partial<Trip>
): Promise<ApiResponse<Trip>> {
  try {
    const response = await api.put(`/trips/${id}`, tripData);
    return response.data;
  } catch (error) {
    console.error("Error updating trip:", error);
    return {
      success: false,
      error: {
        code: "UPDATE_TRIP_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to update trip",
      },
    };
  }
}

export async function deleteTrip(id: string): Promise<ApiResponse<void>> {
  try {
    const response = await api.delete(`/trips/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting trip:", error);
    return {
      success: false,
      error: {
        code: "DELETE_TRIP_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to delete trip",
      },
    };
  }
}

export async function cancelTrip(
  id: string,
  reason: string
): Promise<ApiResponse<Trip>> {
  try {
    const response = await api.patch(`/trips/${id}/cancel`, { reason });
    return response.data;
  } catch (error) {
    console.error("Error cancelling trip:", error);
    return {
      success: false,
      error: {
        code: "CANCEL_TRIP_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to cancel trip",
      },
    };
  }
}

export async function assignDriver(
  tripId: string,
  driverId: string
): Promise<ApiResponse<Trip>> {
  try {
    const response = await api.patch(`/trips/${tripId}/driver`, { driverId });
    return response.data;
  } catch (error) {
    console.error("Error assigning driver:", error);
    return {
      success: false,
      error: {
        code: "ASSIGN_DRIVER_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to assign driver",
      },
    };
  }
}

export async function updateTripStatus(
  tripId: string,
  status: string
): Promise<ApiResponse<Trip>> {
  try {
    const response = await api.patch(`/trips/${tripId}/status`, { status });
    return response.data;
  } catch (error) {
    console.error("Error updating trip status:", error);
    return {
      success: false,
      error: {
        code: "UPDATE_TRIP_STATUS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to update trip status",
      },
    };
  }
}
