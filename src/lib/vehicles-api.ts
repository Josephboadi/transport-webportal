import { ApiResponse, Vehicle } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

export interface FetchVehiclesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export async function fetchVehiclesClient(
  params: FetchVehiclesParams = {}
): Promise<ApiResponse<Vehicle[]>> {
  try {
    const queryParams = new URLSearchParams();

    if (params.page) queryParams.append("page", params.page.toString());
    if (params.limit) queryParams.append("limit", params.limit.toString());
    if (params.search) queryParams.append("search", params.search);
    if (params.status) queryParams.append("status", params.status);
    if (params.type) queryParams.append("type", params.type);
    if (params.sortBy) queryParams.append("sortBy", params.sortBy);
    if (params.sortOrder) queryParams.append("sortOrder", params.sortOrder);

    const response = await axios.get<ApiResponse<Vehicle[]>>(
      `${API_GATEWAY_URL}/vehicles?${queryParams.toString()}`,
      {
        withCredentials: true,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching vehicles:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_VEHICLES_ERROR",
        message: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}

export async function getVehicleByIdClient(
  id: string
): Promise<ApiResponse<Vehicle>> {
  try {
    const response = await axios.get<ApiResponse<Vehicle>>(
      `${API_GATEWAY_URL}/vehicles/${id}`,
      {
        withCredentials: true,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching vehicle:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_VEHICLE_ERROR",
        message: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}

export async function createVehicleClient(
  data: Omit<Vehicle, "id" | "createdAt" | "updatedAt">
): Promise<ApiResponse<Vehicle>> {
  try {
    const response = await axios.post<ApiResponse<Vehicle>>(
      `${API_GATEWAY_URL}/vehicles`,
      data,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error creating vehicle:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "CREATE_VEHICLE_ERROR",
        message: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}

export async function updateVehicleClient(
  id: string,
  data: Partial<Omit<Vehicle, "id" | "createdAt" | "updatedAt">>
): Promise<ApiResponse<Vehicle>> {
  try {
    const response = await axios.put<ApiResponse<Vehicle>>(
      `${API_GATEWAY_URL}/vehicles/${id}`,
      data,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error updating vehicle:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "UPDATE_VEHICLE_ERROR",
        message: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}

export async function deleteVehicleClient(
  id: string
): Promise<ApiResponse<void>> {
  try {
    const response = await axios.delete<ApiResponse<void>>(
      `${API_GATEWAY_URL}/vehicles/${id}`,
      {
        withCredentials: true,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error deleting vehicle:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "DELETE_VEHICLE_ERROR",
        message: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}
