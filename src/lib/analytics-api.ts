/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiResponse } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

// Analytics data types
export interface AnalyticsOverview {
  totalRevenue: number;
  totalBookings: number;
  totalUsers: number;
  totalTrips: number;
  revenueGrowth: number;
  bookingGrowth: number;
  userGrowth: number;
  tripGrowth: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  bookings: number;
}

export interface BookingData {
  date: string;
  bookings: number;
  completed: number;
  cancelled: number;
}

export interface RouteData {
  routeName: string;
  bookings: number;
  revenue: number;
  completionRate: number;
}

export interface VehicleData {
  vehicleType: string;
  count: number;
  utilization: number;
  revenue: number;
}

export interface DriverData {
  driverName: string;
  trips: number;
  revenue: number;
  rating: number;
}

export interface PaymentData {
  method: string;
  count: number;
  amount: number;
}

export interface AnalyticsData {
  overview: AnalyticsOverview;
  revenueData: RevenueData[];
  bookingData: BookingData[];
  routeData: RouteData[];
  vehicleData: VehicleData[];
  driverData: DriverData[];
  paymentData: PaymentData[];
}

export interface ExportOptions {
  timeRange: string;
  format: "csv" | "pdf";
}

export async function getAnalyticsClient(
  timeRange: string = "30d"
): Promise<ApiResponse<AnalyticsData>> {
  try {
    const response = await axios.get<ApiResponse<AnalyticsData>>(
      //   `${API_GATEWAY_URL}/analytics/dashboard?timeRange=${timeRange}`,
      `${API_GATEWAY_URL}/analytics/dashboard?timeRange=${timeRange}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching analytics:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_ANALYTICS_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch analytics",
      },
    };
  }
}

export async function exportAnalyticsClient(
  options: ExportOptions
): Promise<Blob> {
  try {
    const response = await axios.get(
      `${API_GATEWAY_URL}/analytics/export?timeRange=${options.timeRange}&format=${options.format}`,
      {
        withCredentials: true,
        responseType: "blob",
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error exporting analytics:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to export analytics"
    );
  }
}

export async function getRouteAnalyticsClient(
  routeId?: string,
  dateFrom?: string,
  dateTo?: string,
  groupBy: "DAY" | "WEEK" | "MONTH" = "DAY"
): Promise<ApiResponse<any[]>> {
  try {
    const params = new URLSearchParams();
    if (routeId) params.append("routeId", routeId);
    if (dateFrom) params.append("dateFrom", dateFrom);
    if (dateTo) params.append("dateTo", dateTo);
    params.append("groupBy", groupBy);

    const response = await axios.get<ApiResponse<any[]>>(
      `${API_GATEWAY_URL}/analytics/routes?${params.toString()}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching route analytics:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_ROUTE_ANALYTICS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch route analytics",
      },
    };
  }
}

export async function getDriverAnalyticsClient(
  driverId?: string,
  dateFrom?: string,
  dateTo?: string,
  groupBy: "DAY" | "WEEK" | "MONTH" = "DAY"
): Promise<ApiResponse<any[]>> {
  try {
    const params = new URLSearchParams();
    if (driverId) params.append("driverId", driverId);
    if (dateFrom) params.append("dateFrom", dateFrom);
    if (dateTo) params.append("dateTo", dateTo);
    params.append("groupBy", groupBy);

    const response = await axios.get<ApiResponse<any[]>>(
      `${API_GATEWAY_URL}/analytics/drivers?${params.toString()}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching driver analytics:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_DRIVER_ANALYTICS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch driver analytics",
      },
    };
  }
}

export async function getRevenueReportClient(
  dateFrom: string,
  dateTo: string,
  groupBy: "DAY" | "WEEK" | "MONTH" | "ROUTE" | "DRIVER" = "DAY",
  routeId?: string,
  driverId?: string
): Promise<ApiResponse<any[]>> {
  try {
    const params = new URLSearchParams();
    params.append("dateFrom", dateFrom);
    params.append("dateTo", dateTo);
    params.append("groupBy", groupBy);
    if (routeId) params.append("routeId", routeId);
    if (driverId) params.append("driverId", driverId);

    const response = await axios.get<ApiResponse<any[]>>(
      `${API_GATEWAY_URL}/analytics/revenue?${params.toString()}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching revenue report:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_REVENUE_REPORT_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch revenue report",
      },
    };
  }
}

export async function getOccupancyReportClient(
  dateFrom: string,
  dateTo: string,
  routeId?: string,
  threshold?: number
): Promise<ApiResponse<any[]>> {
  try {
    const params = new URLSearchParams();
    params.append("dateFrom", dateFrom);
    params.append("dateTo", dateTo);
    if (routeId) params.append("routeId", routeId);
    if (threshold !== undefined)
      params.append("threshold", threshold.toString());

    const response = await axios.get<ApiResponse<any[]>>(
      `${API_GATEWAY_URL}/analytics/occupancy?${params.toString()}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching occupancy report:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_OCCUPANCY_REPORT_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch occupancy report",
      },
    };
  }
}
