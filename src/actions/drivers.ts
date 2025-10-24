"use server";

import api from "@/lib/api";
import { ApiResponse, Driver, PaginationQuery } from "@/types/backend";

export async function getDrivers(
  query?: PaginationQuery
): Promise<ApiResponse<Driver[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await api.get(`/drivers?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching drivers:", error);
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

export async function getDriver(id: string): Promise<ApiResponse<Driver>> {
  try {
    const response = await api.get(`/drivers/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching driver:", error);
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

export async function createDriver(
  driverData: Partial<Driver>
): Promise<ApiResponse<Driver>> {
  try {
    const response = await api.post("/drivers", driverData);
    return response.data;
  } catch (error) {
    console.error("Error creating driver:", error);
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

export async function updateDriver(
  id: string,
  driverData: Partial<Driver>
): Promise<ApiResponse<Driver>> {
  try {
    const response = await api.put(`/drivers/${id}`, driverData);
    return response.data;
  } catch (error) {
    console.error("Error updating driver:", error);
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

export async function deleteDriver(id: string): Promise<ApiResponse<void>> {
  try {
    const response = await api.delete(`/drivers/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting driver:", error);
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

export async function toggleDriverStatus(
  id: string,
  isActive: boolean
): Promise<ApiResponse<Driver>> {
  try {
    const response = await api.patch(`/drivers/${id}/status`, { isActive });
    return response.data;
  } catch (error) {
    console.error("Error toggling driver status:", error);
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

export async function assignVehicle(
  driverId: string,
  vehicleId: string
): Promise<ApiResponse<Driver>> {
  try {
    const response = await api.patch(`/drivers/${driverId}/vehicle`, {
      vehicleId,
    });
    return response.data;
  } catch (error) {
    console.error("Error assigning vehicle:", error);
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
