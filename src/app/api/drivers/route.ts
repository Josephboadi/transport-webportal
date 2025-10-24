import { NextRequest, NextResponse } from "next/server";

// Mock data for now - replace with actual backend calls
const mockDrivers = [
  {
    id: "driver-1",
    name: "John Doe",
  },
  {
    id: "driver-2",
    name: "Jane Smith",
  },
  {
    id: "driver-3",
    name: "Bob Johnson",
  },
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit");

    // TODO: Call backend driver service
    // For now, return mock data
    let drivers = mockDrivers;

    if (limit) {
      drivers = drivers.slice(0, parseInt(limit));
    }

    return NextResponse.json({ data: drivers });
  } catch (error) {
    console.error("Error fetching drivers:", error);
    return NextResponse.json(
      { error: "Failed to fetch drivers" },
      { status: 500 }
    );
  }
}
