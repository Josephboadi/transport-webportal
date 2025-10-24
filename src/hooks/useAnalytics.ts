/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  AnalyticsData,
  exportAnalyticsClient,
  getAnalyticsClient,
  getDriverAnalyticsClient,
  getOccupancyReportClient,
  getRevenueReportClient,
  getRouteAnalyticsClient,
} from "@/lib/analytics-api";
import {
  useMutation,
  UseMutationOptions,
  useQuery,
  UseQueryOptions,
} from "@tanstack/react-query";

// Query keys
export const analyticsKeys = {
  all: ["analytics"] as const,
  overview: (timeRange: string) =>
    [...analyticsKeys.all, "overview", timeRange] as const,
  routes: (params: any) => [...analyticsKeys.all, "routes", params] as const,
  drivers: (params: any) => [...analyticsKeys.all, "drivers", params] as const,
  revenue: (params: any) => [...analyticsKeys.all, "revenue", params] as const,
  occupancy: (params: any) =>
    [...analyticsKeys.all, "occupancy", params] as const,
};

// Hook for fetching main analytics dashboard data
export function useAnalytics(
  timeRange: string = "30d",
  options?: Omit<
    UseQueryOptions<AnalyticsData, Error, AnalyticsData>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: analyticsKeys.overview(timeRange),
    queryFn: async () => {
      const result = await getAnalyticsClient(timeRange);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch analytics");
      }
      if (!result.data) {
        throw new Error("No analytics data available");
      }
      return result.data;
    },
    ...options,
  });
}

// Hook for fetching route analytics
export function useRouteAnalytics(
  routeId?: string,
  dateFrom?: string,
  dateTo?: string,
  groupBy: "DAY" | "WEEK" | "MONTH" = "DAY",
  options?: Omit<UseQueryOptions<any[], Error, any[]>, "queryKey" | "queryFn">
) {
  const params = { routeId, dateFrom, dateTo, groupBy };

  return useQuery({
    queryKey: analyticsKeys.routes(params),
    queryFn: async () => {
      const result = await getRouteAnalyticsClient(
        routeId,
        dateFrom,
        dateTo,
        groupBy
      );
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to fetch route analytics"
        );
      }
      return result.data || [];
    },
    enabled: !!(dateFrom && dateTo),
    ...options,
  });
}

// Hook for fetching driver analytics
export function useDriverAnalytics(
  driverId?: string,
  dateFrom?: string,
  dateTo?: string,
  groupBy: "DAY" | "WEEK" | "MONTH" = "DAY",
  options?: Omit<UseQueryOptions<any[], Error, any[]>, "queryKey" | "queryFn">
) {
  const params = { driverId, dateFrom, dateTo, groupBy };

  return useQuery({
    queryKey: analyticsKeys.drivers(params),
    queryFn: async () => {
      const result = await getDriverAnalyticsClient(
        driverId,
        dateFrom,
        dateTo,
        groupBy
      );
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to fetch driver analytics"
        );
      }
      return result.data || [];
    },
    enabled: !!(dateFrom && dateTo),
    ...options,
  });
}

// Hook for fetching revenue reports
export function useRevenueReport(
  dateFrom: string,
  dateTo: string,
  groupBy: "DAY" | "WEEK" | "MONTH" | "ROUTE" | "DRIVER" = "DAY",
  routeId?: string,
  driverId?: string,
  options?: Omit<UseQueryOptions<any[], Error, any[]>, "queryKey" | "queryFn">
) {
  const params = { dateFrom, dateTo, groupBy, routeId, driverId };

  return useQuery({
    queryKey: analyticsKeys.revenue(params),
    queryFn: async () => {
      const result = await getRevenueReportClient(
        dateFrom,
        dateTo,
        groupBy,
        routeId,
        driverId
      );
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to fetch revenue report"
        );
      }
      return result.data || [];
    },
    enabled: !!(dateFrom && dateTo),
    ...options,
  });
}

// Hook for fetching occupancy reports
export function useOccupancyReport(
  dateFrom: string,
  dateTo: string,
  routeId?: string,
  threshold?: number,
  options?: Omit<UseQueryOptions<any[], Error, any[]>, "queryKey" | "queryFn">
) {
  const params = { dateFrom, dateTo, routeId, threshold };

  return useQuery({
    queryKey: analyticsKeys.occupancy(params),
    queryFn: async () => {
      const result = await getOccupancyReportClient(
        dateFrom,
        dateTo,
        routeId,
        threshold
      );
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to fetch occupancy report"
        );
      }
      return result.data || [];
    },
    enabled: !!(dateFrom && dateTo),
    ...options,
  });
}

// Hook for exporting analytics data
export function useExportAnalytics(
  options?: UseMutationOptions<
    Blob,
    Error,
    { timeRange: string; format: "csv" | "pdf" }
  >
) {
  return useMutation({
    mutationFn: async ({
      timeRange,
      format,
    }: {
      timeRange: string;
      format: "csv" | "pdf";
    }) => {
      const result = await exportAnalyticsClient({ timeRange, format });
      return result;
    },
    ...options,
  });
}

// Utility hook for analytics filters and defaults
export function useAnalyticsFilters() {
  return {
    defaultTimeRange: "30d",
    timeRanges: [
      { label: "Last 7 days", value: "7d", days: 7 },
      { label: "Last 30 days", value: "30d", days: 30 },
      { label: "Last 90 days", value: "90d", days: 90 },
      { label: "Last 6 months", value: "6m", days: 180 },
      { label: "Last year", value: "1y", days: 365 },
    ],
    defaultGroupBy: "DAY" as const,
    groupByOptions: [
      { label: "Daily", value: "DAY" },
      { label: "Weekly", value: "WEEK" },
      { label: "Monthly", value: "MONTH" },
    ],
    reportGroupByOptions: [
      { label: "Daily", value: "DAY" },
      { label: "Weekly", value: "WEEK" },
      { label: "Monthly", value: "MONTH" },
      { label: "By Route", value: "ROUTE" },
      { label: "By Driver", value: "DRIVER" },
    ],
  };
}

// Helper function to download exported analytics
export function downloadAnalyticsExport(
  blob: Blob,
  timeRange: string,
  format: "csv" | "pdf"
) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `analytics-${timeRange}.${format}`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}
