import { NextRequest, NextResponse } from "next/server";

// Mock analytics data
const generateMockAnalyticsData = (timeRange: string) => {
  const days =
    timeRange === "7d"
      ? 7
      : timeRange === "30d"
      ? 30
      : timeRange === "90d"
      ? 90
      : timeRange === "6m"
      ? 180
      : 365;

  // Generate date range
  const dates = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split("T")[0]);
  }

  // Generate revenue data
  const revenueData = dates.map((date) => ({
    date,
    revenue: Math.floor(Math.random() * 5000) + 1000,
    bookings: Math.floor(Math.random() * 50) + 10,
  }));

  // Generate booking data
  const bookingData = dates.map((date) => ({
    date,
    bookings: Math.floor(Math.random() * 30) + 5,
    completed: Math.floor(Math.random() * 25) + 3,
    cancelled: Math.floor(Math.random() * 5),
  }));

  // Route data
  const routeData = [
    {
      routeName: "Downtown → Airport",
      bookings: 245,
      revenue: 12250,
      completionRate: 94.5,
    },
    {
      routeName: "Airport → Downtown",
      bookings: 198,
      revenue: 9900,
      completionRate: 96.2,
    },
    {
      routeName: "City Center → Mall",
      bookings: 156,
      revenue: 7800,
      completionRate: 91.8,
    },
    {
      routeName: "Mall → City Center",
      bookings: 134,
      revenue: 6700,
      completionRate: 93.1,
    },
    {
      routeName: "Suburb → Downtown",
      bookings: 89,
      revenue: 4450,
      completionRate: 88.7,
    },
  ];

  // Vehicle data
  const vehicleData = [
    { vehicleType: "Sedan", count: 25, utilization: 78.5, revenue: 15680 },
    { vehicleType: "SUV", count: 18, utilization: 82.3, revenue: 18450 },
    { vehicleType: "Van", count: 12, utilization: 65.4, revenue: 9870 },
    { vehicleType: "Luxury", count: 8, utilization: 91.2, revenue: 22100 },
  ];

  // Driver data
  const driverData = [
    { driverName: "John Smith", trips: 45, revenue: 2250, rating: 4.8 },
    { driverName: "Sarah Johnson", trips: 42, revenue: 2100, rating: 4.9 },
    { driverName: "Mike Davis", trips: 38, revenue: 1900, rating: 4.7 },
    { driverName: "Emma Wilson", trips: 35, revenue: 1750, rating: 4.6 },
    { driverName: "David Brown", trips: 32, revenue: 1600, rating: 4.5 },
  ];

  // Payment data
  const paymentData = [
    { method: "Credit Card", count: 456, amount: 22800 },
    { method: "Debit Card", count: 234, amount: 11700 },
    { method: "Cash", count: 123, amount: 6150 },
    { method: "Digital Wallet", count: 89, amount: 4450 },
  ];

  // Calculate totals
  const totalRevenue = revenueData.reduce((sum, item) => sum + item.revenue, 0);
  const totalBookings = bookingData.reduce(
    (sum, item) => sum + item.bookings,
    0
  );
  const totalUsers = 1250; // Mock value
  const totalTrips = totalBookings; // Mock value

  // Calculate growth (mock values)
  const revenueGrowth = 12.5;
  const bookingGrowth = 8.3;
  const userGrowth = 15.2;
  const tripGrowth = 10.1;

  return {
    overview: {
      totalRevenue,
      totalBookings,
      totalUsers,
      totalTrips,
      revenueGrowth,
      bookingGrowth,
      userGrowth,
      tripGrowth,
    },
    revenueData,
    bookingData,
    routeData,
    vehicleData,
    driverData,
    paymentData,
  };
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get("timeRange") || "30d";

    // Validate timeRange
    const validRanges = ["7d", "30d", "90d", "6m", "1y"];
    if (!validRanges.includes(timeRange)) {
      return NextResponse.json(
        { error: "Invalid time range. Must be one of: 7d, 30d, 90d, 6m, 1y" },
        { status: 400 }
      );
    }

    // Generate mock analytics data
    const analyticsData = generateMockAnalyticsData(timeRange);

    return NextResponse.json(analyticsData);
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics data" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get("timeRange") || "30d";
    const format = searchParams.get("format");

    if (format === "csv" || format === "pdf") {
      // In a real application, this would generate and return the actual file
      // For now, we'll return a mock response
      return new NextResponse(
        `Mock ${format.toUpperCase()} export for time range: ${timeRange}`,
        {
          status: 200,
          headers: {
            "Content-Type": format === "csv" ? "text/csv" : "application/pdf",
            "Content-Disposition": `attachment; filename="analytics-${timeRange}.${format}"`,
          },
        }
      );
    }

    return NextResponse.json(
      { error: "Invalid format. Must be 'csv' or 'pdf'" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Analytics export error:", error);
    return NextResponse.json(
      { error: "Failed to export analytics" },
      { status: 500 }
    );
  }
}
