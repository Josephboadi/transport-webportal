import { ApiResponse, Driver, PaginationQuery } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

export async function getDriversClient(
  query?: PaginationQuery
): Promise<ApiResponse<Driver[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await axios.get<ApiResponse<Driver[]>>(
      `${API_GATEWAY_URL}/drivers?${params.toString()}`,
      {
        withCredentials: true,
      }
    );
    console.log(
      "Driver response=========================================, ",
      response.data
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching drivers:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_DRIVERS_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch drivers",
      },
    };
  }
}

export async function getDriverClient(
  id: string
): Promise<ApiResponse<Driver>> {
  try {
    const response = await axios.get<ApiResponse<Driver>>(
      `${API_GATEWAY_URL}/drivers/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching driver:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_DRIVER_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch driver",
      },
    };
  }
}

export async function createDriverClient(
  driverData: Partial<Driver>
): Promise<ApiResponse<Driver>> {
  try {
    const response = await axios.post<ApiResponse<Driver>>(
      `${API_GATEWAY_URL}/drivers`,
      driverData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error creating driver:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "CREATE_DRIVER_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to create driver",
      },
    };
  }
}

export async function updateDriverClient(
  id: string,
  driverData: Partial<Driver>
): Promise<ApiResponse<Driver>> {
  try {
    const response = await axios.put<ApiResponse<Driver>>(
      `${API_GATEWAY_URL}/drivers/${id}`,
      driverData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating driver:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "UPDATE_DRIVER_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to update driver",
      },
    };
  }
}

export async function deleteDriverClient(
  id: string
): Promise<ApiResponse<void>> {
  try {
    const response = await axios.delete<ApiResponse<void>>(
      `${API_GATEWAY_URL}/drivers/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting driver:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "DELETE_DRIVER_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to delete driver",
      },
    };
  }
}

export async function toggleDriverStatusClient(
  id: string,
  isActive: boolean
): Promise<ApiResponse<Driver>> {
  try {
    const response = await axios.patch<ApiResponse<Driver>>(
      `${API_GATEWAY_URL}/drivers/${id}/status`,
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
    console.error("Error toggling driver status:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "TOGGLE_DRIVER_STATUS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to toggle driver status",
      },
    };
  }
}

export async function assignVehicleClient(
  driverId: string,
  vehicleId: string
): Promise<ApiResponse<Driver>> {
  try {
    const response = await axios.put<ApiResponse<Driver>>(
      `${API_GATEWAY_URL}/drivers/${driverId}/vehicle`,
      {
        vehicleId,
      },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error assigning vehicle:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "ASSIGN_VEHICLE_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to assign vehicle",
      },
    };
  }
}
