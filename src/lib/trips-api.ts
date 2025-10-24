import { ApiResponse, PaginationQuery, Trip } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

export async function getTripsClient(
  query?: PaginationQuery
): Promise<ApiResponse<Trip[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await axios.get<ApiResponse<Trip[]>>(
      `${API_GATEWAY_URL}/trips?${params.toString()}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching trips:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function getTripClient(id: string): Promise<ApiResponse<Trip>> {
  try {
    const response = await axios.get<ApiResponse<Trip>>(
      `${API_GATEWAY_URL}/trips/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching trip:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function createTripClient(
  tripData: Partial<Trip>
): Promise<ApiResponse<Trip>> {
  try {
    const response = await axios.post<ApiResponse<Trip>>(
      `${API_GATEWAY_URL}/trips`,
      tripData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error creating trip:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function updateTripClient(
  id: string,
  tripData: Partial<Trip>
): Promise<ApiResponse<Trip>> {
  try {
    const response = await axios.put<ApiResponse<Trip>>(
      `${API_GATEWAY_URL}/trips/${id}`,
      tripData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating trip:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function deleteTripClient(id: string): Promise<ApiResponse<void>> {
  try {
    const response = await axios.delete<ApiResponse<void>>(
      `${API_GATEWAY_URL}/trips/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting trip:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function cancelTripClient(
  id: string,
  reason: string
): Promise<ApiResponse<Trip>> {
  try {
    const response = await axios.patch<ApiResponse<Trip>>(
      `${API_GATEWAY_URL}/trips/${id}/cancel`,
      { reason },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error cancelling trip:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function assignDriverClient(
  tripId: string,
  driverId: string
): Promise<ApiResponse<Trip>> {
  try {
    const response = await axios.patch<ApiResponse<Trip>>(
      `${API_GATEWAY_URL}/trips/${tripId}/driver`,
      { driverId },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error assigning driver:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function updateTripStatusClient(
  id: string,
  status: string
): Promise<ApiResponse<Trip>> {
  try {
    const response = await axios.patch<ApiResponse<Trip>>(
      `${API_GATEWAY_URL}/trips/${id}/status`,
      { status },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating trip status:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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
