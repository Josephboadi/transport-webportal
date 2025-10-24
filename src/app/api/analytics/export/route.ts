import { NextRequest, NextResponse } from "next/server";

// Mock CSV data generation
const generateCSVData = (timeRange: string) => {
  const headers = [
    "Date",
    "Revenue",
    "Bookings",
    "Completed Trips",
    "Cancelled Trips",
    "Active Users",
  ];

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

  const rows = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];

    rows.push([
      dateStr,
      (Math.floor(Math.random() * 5000) + 1000).toString(),
      (Math.floor(Math.random() * 50) + 10).toString(),
      (Math.floor(Math.random() * 40) + 5).toString(),
      Math.floor(Math.random() * 10).toString(),
      (Math.floor(Math.random() * 200) + 50).toString(),
    ]);
  }

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(","))
    .join("\n");

  return csvContent;
};

// Mock PDF data (in a real app, this would generate an actual PDF)
const generatePDFData = (timeRange: string) => {
  return `Analytics Report for ${timeRange}\n\nGenerated on: ${new Date().toISOString()}\n\nThis is a mock PDF export. In a real application, this would contain formatted charts and data.`;
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get("timeRange") || "30d";
    const format = searchParams.get("format") || "csv";

    // Validate parameters
    const validRanges = ["7d", "30d", "90d", "6m", "1y"];
    const validFormats = ["csv", "pdf"];

    if (!validRanges.includes(timeRange)) {
      return NextResponse.json(
        { error: "Invalid time range. Must be one of: 7d, 30d, 90d, 6m, 1y" },
        { status: 400 }
      );
    }

    if (!validFormats.includes(format)) {
      return NextResponse.json(
        { error: "Invalid format. Must be 'csv' or 'pdf'" },
        { status: 400 }
      );
    }

    let content: string;
    let contentType: string;
    let filename: string;

    if (format === "csv") {
      content = generateCSVData(timeRange);
      contentType = "text/csv; charset=utf-8";
      filename = `analytics-${timeRange}.csv`;
    } else {
      content = generatePDFData(timeRange);
      contentType = "application/pdf";
      filename = `analytics-${timeRange}.pdf`;
    }

    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Analytics export error:", error);
    return NextResponse.json(
      { error: "Failed to export analytics data" },
      { status: 500 }
    );
  }
}
