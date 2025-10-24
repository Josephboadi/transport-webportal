import { NextRequest, NextResponse } from "next/server";

// Mock data for now - replace with actual backend calls
const mockVehicles = [
  {
    id: "1",
    licensePlate: "ABC-123",
    make: "Toyota",
    model: "Hiace",
    year: 2020,
    type: "BUS" as const,
    capacity: 50,
    fuelType: "DIESEL" as const,
    registrationNumber: "REG001",
    registrationExpiry: "2025-12-31",
    insuranceNumber: "INS001",
    insuranceExpiry: "2025-12-31",
    status: "ACTIVE" as const,
    driverId: "driver-1",
    driverName: "John Doe",
    lastMaintenanceDate: "2024-01-15",
    nextMaintenanceDate: "2024-07-15",
    mileage: 50000,
    features: ["Air Conditioning", "WiFi"],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
  },
];

export async function GET() {
  try {
    // TODO: Call backend vehicle service
    // For now, return mock data
    return NextResponse.json(mockVehicles);
  } catch (error) {
    console.error("Error fetching vehicles:", error);
    return NextResponse.json(
      { error: "Failed to fetch vehicles" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // TODO: Call backend vehicle service to create vehicle
    // For now, return mock response
    const newVehicle = {
      id: Date.now().toString(),
      ...body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json(newVehicle, { status: 201 });
  } catch (error) {
    console.error("Error creating vehicle:", error);
    return NextResponse.json(
      { error: "Failed to create vehicle" },
      { status: 500 }
    );
  }
}
