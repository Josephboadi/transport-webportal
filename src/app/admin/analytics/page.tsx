"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  downloadAnalyticsExport,
  useAnalytics,
  useExportAnalytics,
  useRouteAnalytics,
} from "@/hooks/useAnalytics";
import { format } from "date-fns";
import {
  Calendar,
  DollarSign,
  Download,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import React, { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Types
interface AnalyticsData {
  overview: {
    totalRevenue: number;
    totalBookings: number;
    totalUsers: number;
    totalTrips: number;
    revenueGrowth: number;
    bookingGrowth: number;
    userGrowth: number;
    tripGrowth: number;
  };
  revenueData: Array<{
    date: string;
    revenue: number;
    bookings: number;
  }>;
  bookingData: Array<{
    date: string;
    bookings: number;
    completed: number;
    cancelled: number;
  }>;
  routeData: Array<{
    routeName: string;
    bookings: number;
    revenue: number;
    completionRate: number;
  }>;
  vehicleData: Array<{
    vehicleType: string;
    count: number;
    utilization: number;
    revenue: number;
  }>;
  driverData: Array<{
    driverName: string;
    trips: number;
    revenue: number;
    rating: number;
  }>;
  paymentData: Array<{
    method: string;
    count: number;
    amount: number;
  }>;
}

interface TimeRange {
  label: string;
  value: string;
  days: number;
}

type IconType = React.ComponentType<{
  className?: string;
  size?: number;
  color?: string;
}>;

// Time ranges
const timeRanges: TimeRange[] = [
  { label: "Last 7 days", value: "7d", days: 7 },
  { label: "Last 30 days", value: "30d", days: 30 },
  { label: "Last 90 days", value: "90d", days: 90 },
  { label: "Last 6 months", value: "6m", days: 180 },
  { label: "Last year", value: "1y", days: 365 },
];

// Colors for charts
const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
];

// Metric Card Component
const MetricCard = ({
  title,
  value,
  change,
  icon: Icon,
  format = "number",
}: {
  title: string;
  value: number;
  change: number;
  icon: IconType;
  format?: "number" | "currency" | "percentage";
}) => {
  const formatValue = (val: number) => {
    switch (format) {
      case "currency":
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(val);
      case "percentage":
        return `${val?.toFixed(1)}%`;
      default:
        return val?.toLocaleString();
    }
  };

  const isPositive = change >= 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatValue(value)}</div>
        <div className="flex items-center text-xs text-muted-foreground">
          {isPositive ? (
            <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
          )}
          <span className={isPositive ? "text-green-500" : "text-red-500"}>
            {Math.abs(change).toFixed(1)}% from previous period
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

// Main component
export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("30d");

  const { data: analytics, isLoading, error } = useAnalytics(timeRange);
  console.log(
    "Analytics Data=================================================================, ",
    analytics
  );
  const routeData = useRouteAnalytics();

  console.log(
    "Analytics routeData======================================================, ",
    routeData
  );

  const exportAnalyticsMutation = useExportAnalytics({
    onSuccess: (blob, { timeRange, format }) => {
      downloadAnalyticsExport(blob, timeRange, format);
    },
    onError: (error) => {
      console.error("Export failed:", error);
    },
  });

  const handleExport = async (format: "csv" | "pdf") => {
    exportAnalyticsMutation.mutate({ timeRange, format });
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-red-500">
          Failed to load analytics data. Please try again.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        <div className="flex items-center space-x-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeRanges.map((range) => (
                <SelectItem key={range.value} value={range.value}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={() => handleExport("csv")}
            disabled={exportAnalyticsMutation.isPending || !analytics}
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport("pdf")}
            disabled={exportAnalyticsMutation.isPending || !analytics}
          >
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Revenue"
            value={analytics.overview.revenue.total}
            change={analytics.overview.revenue.monthly}
            icon={DollarSign}
            format="currency"
          />
          <MetricCard
            title="Total Bookings"
            value={analytics.overview.bookings.total}
            change={analytics.overview.bookings.total}
            icon={Calendar}
            format="number"
          />
          <MetricCard
            title="Total Users"
            value={analytics.overview.users.total}
            change={analytics.overview.users.total}
            icon={Users}
            format="number"
          />
          <MetricCard
            title="Total Trips"
            value={analytics.overview.trips.total}
            change={analytics.overview.trips.total}
            icon={TrendingUp}
            format="number"
          />
        </div>
      )}

      {/* Charts */}
      {analytics && (
        <Tabs defaultValue="revenue" className="space-y-4">
          <TabsList>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
            <TabsTrigger value="routes">Routes</TabsTrigger>
            <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            <TabsTrigger value="drivers">Drivers</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>

          {/* Revenue Chart */}
          <TabsContent value="revenue" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analytics.revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value: string) =>
                        format(new Date(value), "MMM dd")
                      }
                    />
                    <YAxis
                      tickFormatter={(value: number) =>
                        `$${value.toLocaleString()}`
                      }
                    />
                    <Tooltip
                      labelFormatter={(value: string) =>
                        format(new Date(value), "PPP")
                      }
                      formatter={(value: unknown, name: string | number) => [
                        `$${Number(value as number).toLocaleString()}`,
                        name,
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#8884d8"
                      fill="#8884d8"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Chart */}
          <TabsContent value="bookings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Booking Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics.bookingData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value: string) =>
                        format(new Date(value), "MMM dd")
                      }
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(value: string) =>
                        format(new Date(value), "PPP")
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="bookings"
                      stroke="#8884d8"
                      name="Total Bookings"
                    />
                    <Line
                      type="monotone"
                      dataKey="completed"
                      stroke="#82ca9d"
                      name="Completed"
                    />
                    <Line
                      type="monotone"
                      dataKey="cancelled"
                      stroke="#ff7300"
                      name="Cancelled"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Routes Chart */}
          <TabsContent value="routes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Route Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.routeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="routeName"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="bookings" fill="#8884d8" name="Bookings" />
                    <Bar dataKey="revenue" fill="#82ca9d" name="Revenue" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vehicles Chart */}
          <TabsContent value="vehicles" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Vehicle Utilization</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics?.vehicleData?.map((item) => ({
                        ...item,
                        name: item.vehicleType,
                      }))}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ value, name }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {analytics?.vehicleData?.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Drivers Chart */}
          <TabsContent value="drivers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Driver Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics?.driverData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="driverName"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="trips" fill="#8884d8" name="Trips" />
                    <Bar dataKey="revenue" fill="#82ca9d" name="Revenue" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payments Chart */}
          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Payment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics?.paymentData?.map((item) => ({
                        ...item,
                        name: item.method,
                      }))}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ value, name }) =>
                        `${name}: $${Number(value).toLocaleString()}`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="amount"
                    >
                      {analytics?.paymentData?.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Loading state */}
      {isLoading && (
        <Card className="h-96">
          <div className="flex items-center justify-center h-full">
            Loading analytics data...
          </div>
        </Card>
      )}
    </div>
  );
}
