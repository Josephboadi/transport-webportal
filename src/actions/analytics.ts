"use server";

import { ApiResponse } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:3001";

// Analytics data types
export interface DashboardOverviewStats {
  totalUsers: number;
  totalDrivers: number;
  totalTrips: number;
  totalBookings: number;
  totalRevenue: number;
  activeTrips: number;
  completedTrips: number;
  cancelledTrips: number;
  averageRating: number;
}

export interface UserGrowthData {
  date: string;
  totalUsers: number;
  newUsers: number;
  activeUsers: number;
}

export interface TripStatisticsData {
  date: string;
  totalTrips: number;
  completedTrips: number;
  cancelledTrips: number;
  averageDuration: number;
}

export interface BookingTrendsData {
  date: string;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  completedBookings: number;
}

export interface RevenueAnalyticsData {
  date: string;
  totalRevenue: number;
  bookingRevenue: number;
  otherRevenue: number;
}

export interface LocationPopularityData {
  locationId: string;
  locationName: string;
  pickupCount: number;
  dropoffCount: number;
  totalBookings: number;
}

export interface DriverPerformanceData {
  driverId: string;
  driverName: string;
  totalTrips: number;
  completedTrips: number;
  cancelledTrips: number;
  averageRating: number;
  totalRevenue: number;
}

export interface AnalyticsFilters {
  startDate?: string;
  endDate?: string;
  locationId?: string;
  driverId?: string;
}

// Server actions for analytics data
export async function getDashboardOverviewStats(
  filters?: AnalyticsFilters
): Promise<DashboardOverviewStats | null> {
  try {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await axios.get<ApiResponse<DashboardOverviewStats>>(
      `${API_GATEWAY_URL}/analytics/dashboard/overview?${params.toString()}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return null;
  } catch (error: unknown) {
    console.error("Get dashboard overview stats error:", error);
    return null;
  }
}

export async function getUserGrowthTrends(
  filters?: AnalyticsFilters
): Promise<UserGrowthData[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await axios.get<ApiResponse<UserGrowthData[]>>(
      `${API_GATEWAY_URL}/analytics/users/growth?${params.toString()}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return [];
  } catch (error: unknown) {
    console.error("Get user growth trends error:", error);
    return [];
  }
}

export async function getTripStatisticsOverTime(
  filters?: AnalyticsFilters
): Promise<TripStatisticsData[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await axios.get<ApiResponse<TripStatisticsData[]>>(
      `${API_GATEWAY_URL}/analytics/trips/statistics?${params.toString()}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return [];
  } catch (error: unknown) {
    console.error("Get trip statistics error:", error);
    return [];
  }
}

export async function getBookingTrends(
  filters?: AnalyticsFilters
): Promise<BookingTrendsData[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await axios.get<ApiResponse<BookingTrendsData[]>>(
      `${API_GATEWAY_URL}/analytics/bookings/trends?${params.toString()}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return [];
  } catch (error: unknown) {
    console.error("Get booking trends error:", error);
    return [];
  }
}

export async function getRevenueAnalytics(
  filters?: AnalyticsFilters
): Promise<RevenueAnalyticsData[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await axios.get<ApiResponse<RevenueAnalyticsData[]>>(
      `${API_GATEWAY_URL}/analytics/revenue/analytics?${params.toString()}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return [];
  } catch (error: unknown) {
    console.error("Get revenue analytics error:", error);
    return [];
  }
}

export async function getLocationPopularity(
  filters?: AnalyticsFilters
): Promise<LocationPopularityData[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await axios.get<ApiResponse<LocationPopularityData[]>>(
      `${API_GATEWAY_URL}/analytics/locations/popularity?${params.toString()}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return [];
  } catch (error: unknown) {
    console.error("Get location popularity error:", error);
    return [];
  }
}

export async function getDriverPerformanceMetrics(
  filters?: AnalyticsFilters
): Promise<DriverPerformanceData[]> {
  try {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);

    const response = await axios.get<ApiResponse<DriverPerformanceData[]>>(
      `${API_GATEWAY_URL}/analytics/drivers/performance?${params.toString()}`,
      {
        withCredentials: true,
      }
    );

    if (response.data.success && response.data.data) {
      return response.data.data;
    }

    return [];
  } catch (error: unknown) {
    console.error("Get driver performance metrics error:", error);
    return [];
  }
}
