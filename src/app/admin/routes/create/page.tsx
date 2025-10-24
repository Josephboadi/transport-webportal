"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Button } from "@/components/ui/button";
import { useLocations } from "@/hooks/useLocations";
import { useCreateRoute } from "@/hooks/useRoutes";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateRoutePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    routeName: "",
    routeCode: "",
    description: "",
    estimatedDurationMinutes: "",
    maxCapacity: "",
    operatingDays: [] as number[],
    departureTimes: [] as string[],
    basePrice: "",
    perStopPrice: "",
    distanceBasedPricing: false,
    isActive: true,
    createdBy: "admin", // TODO: Get from auth context
    pickupLocations: [] as {
      locationId: string;
      sequenceOrder: number;
      locationType: "PICKUP" | "DROPOFF";
      estimatedArrival?: string;
    }[],
    dropoffLocations: [] as {
      locationId: string;
      sequenceOrder: number;
      locationType: "PICKUP" | "DROPOFF";
      estimatedArrival?: string;
    }[],
  });

  // Fetch all locations for the dropdowns
  const { data: locationsData, isLoading: locationsLoading } = useLocations({
    limit: 100, // Get more locations for the dropdown
  });

  const locations = Array.isArray(locationsData?.data)
    ? locationsData.data
    : [];

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? (value === "" ? "" : Number(value)) : value,
    }));
  };

  const handleArrayChange = (name: string, value: string[]) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMultiSelectChange = (name: string, selectedOptions: string[]) => {
    if (name === "operatingDays") {
      const days = selectedOptions.map((day) => {
        const dayMap: { [key: string]: number } = {
          Monday: 1,
          Tuesday: 2,
          Wednesday: 3,
          Thursday: 4,
          Friday: 5,
          Saturday: 6,
          Sunday: 0,
        };
        return dayMap[day];
      });
      setFormData((prev) => ({
        ...prev,
        operatingDays: days,
      }));
    } else if (name === "pickupLocations") {
      const locations = selectedOptions.map((locationId, index) => ({
        locationId,
        sequenceOrder: index + 1,
        locationType: "PICKUP" as const,
      }));
      setFormData((prev) => ({
        ...prev,
        pickupLocations: locations,
      }));
    } else if (name === "dropoffLocations") {
      const locations = selectedOptions.map((locationId, index) => ({
        locationId,
        sequenceOrder: index + 1,
        locationType: "DROPOFF" as const,
      }));
      setFormData((prev) => ({
        ...prev,
        dropoffLocations: locations,
      }));
    }
  };

  const createRouteMutation = useCreateRoute({
    onSuccess: () => {
      router.push("/admin/routes");
    },
    onError: (error: Error) => {
      console.error("Error creating route:", error);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Convert form data to match CreateRouteForm type
    const routeData = {
      ...formData,
      estimatedDurationMinutes: Number(formData.estimatedDurationMinutes),
      maxCapacity: Number(formData.maxCapacity),
      basePrice: Number(formData.basePrice),
      perStopPrice: Number(formData.perStopPrice),
    };

    createRouteMutation.mutate(routeData);
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.ROUTE_CREATE]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&#39;t have permission to create routes.
            </p>
            <Link href="/admin/routes">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Routes
              </Button>
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Link href="/admin/routes">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Create New Route
            </h1>
            <p className="mt-2 text-gray-600">
              Add a new route to the transport system with origin, destination,
              and pricing information.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Route Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Fill in the details below to create a new route.
            </p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-6 gap-6">
                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="routeName"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Route Name
                  </label>
                  <input
                    type="text"
                    id="routeName"
                    name="routeName"
                    value={formData.routeName}
                    onChange={handleChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="e.g., Downtown to Airport"
                    required
                  />
                </div>

                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="routeCode"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Route Code
                  </label>
                  <input
                    type="text"
                    id="routeCode"
                    name="routeCode"
                    value={formData.routeCode}
                    onChange={handleChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="e.g., DTN-AIR"
                    required
                  />
                </div>

                <div className="col-span-6">
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Provide a detailed description of the route..."
                  />
                </div>

                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="maxCapacity"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Max Capacity
                  </label>
                  <input
                    type="number"
                    id="maxCapacity"
                    name="maxCapacity"
                    value={formData.maxCapacity}
                    onChange={handleChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="50"
                    min="1"
                    required
                  />
                </div>

                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="estimatedDurationMinutes"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Estimated Duration (minutes)
                  </label>
                  <input
                    type="number"
                    id="estimatedDurationMinutes"
                    name="estimatedDurationMinutes"
                    value={formData.estimatedDurationMinutes}
                    onChange={handleChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>

                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="basePrice"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Base Price
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      type="number"
                      id="basePrice"
                      name="basePrice"
                      value={formData.basePrice}
                      onChange={handleChange}
                      className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>
                </div>

                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="perStopPrice"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Per Stop Price
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-500 sm:text-sm">$</span>
                    </div>
                    <input
                      type="number"
                      id="perStopPrice"
                      name="perStopPrice"
                      value={formData.perStopPrice}
                      onChange={handleChange}
                      className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>
                </div>

                <div className="col-span-6">
                  <label
                    htmlFor="operatingDays"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Operating Days
                  </label>
                  <select
                    multiple
                    id="operatingDays"
                    name="operatingDays"
                    value={formData.operatingDays.map((day) => {
                      const dayNames = [
                        "Sunday",
                        "Monday",
                        "Tuesday",
                        "Wednesday",
                        "Thursday",
                        "Friday",
                        "Saturday",
                      ];
                      return dayNames[day];
                    })}
                    onChange={(e) => {
                      const selectedOptions = Array.from(
                        e.target.selectedOptions,
                        (option) => option.value
                      );
                      handleMultiSelectChange("operatingDays", selectedOptions);
                    }}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </div>

                <div className="col-span-6">
                  <label
                    htmlFor="departureTimes"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Departure Times
                  </label>
                  <input
                    type="text"
                    id="departureTimes"
                    name="departureTimes"
                    value={formData.departureTimes.join(", ")}
                    onChange={(e) => {
                      const times = e.target.value
                        .split(",")
                        .map((time) => time.trim())
                        .filter((time) => time);
                      handleArrayChange("departureTimes", times);
                    }}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="e.g., 08:00, 12:00, 16:00"
                    required
                  />
                </div>

                <div className="col-span-6">
                  <label
                    htmlFor="distanceBasedPricing"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Distance Based Pricing
                  </label>
                  <div className="mt-1">
                    <input
                      type="checkbox"
                      id="distanceBasedPricing"
                      name="distanceBasedPricing"
                      checked={formData.distanceBasedPricing}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          distanceBasedPricing: e.target.checked,
                        }));
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label
                      htmlFor="distanceBasedPricing"
                      className="ml-2 text-sm text-gray-700"
                    >
                      Enable distance-based pricing
                    </label>
                  </div>
                </div>

                <div className="col-span-6">
                  <label
                    htmlFor="pickupLocations"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Pickup Locations
                  </label>
                  <select
                    multiple
                    id="pickupLocations"
                    name="pickupLocations"
                    value={formData.pickupLocations.map(
                      (loc) => loc.locationId
                    )}
                    onChange={(e) => {
                      const selectedOptions = Array.from(
                        e.target.selectedOptions,
                        (option) => option.value
                      );
                      handleMultiSelectChange(
                        "pickupLocations",
                        selectedOptions
                      );
                    }}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                    disabled={locationsLoading}
                  >
                    {locations
                      .filter(
                        (loc) =>
                          loc.locationType === "PICKUP" ||
                          loc.locationType === "BOTH"
                      )
                      .map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.name} - {location.address}
                        </option>
                      ))}
                  </select>
                  {!locationsLoading && locations.length === 0 && (
                    <p className="mt-1 text-sm text-gray-500">
                      No locations available.{" "}
                      <Link
                        href="/admin/locations/create"
                        className="text-indigo-600 hover:text-indigo-500"
                      >
                        Create one first
                      </Link>
                    </p>
                  )}
                </div>

                <div className="col-span-6">
                  <label
                    htmlFor="dropoffLocations"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Dropoff Locations
                  </label>
                  <select
                    multiple
                    id="dropoffLocations"
                    name="dropoffLocations"
                    value={formData.dropoffLocations.map(
                      (loc) => loc.locationId
                    )}
                    onChange={(e) => {
                      const selectedOptions = Array.from(
                        e.target.selectedOptions,
                        (option) => option.value
                      );
                      handleMultiSelectChange(
                        "dropoffLocations",
                        selectedOptions
                      );
                    }}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                    disabled={locationsLoading}
                  >
                    {locations
                      .filter(
                        (loc) =>
                          loc.locationType === "DROPOFF" ||
                          loc.locationType === "BOTH"
                      )
                      .map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.name} - {location.address}
                        </option>
                      ))}
                  </select>
                  {!locationsLoading && locations.length === 0 && (
                    <p className="mt-1 text-sm text-gray-500">
                      No locations available.{" "}
                      <Link
                        href="/admin/locations/create"
                        className="text-indigo-600 hover:text-indigo-500"
                      >
                        Create one first
                      </Link>
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit">Create Route</Button>
            </div>
          </form>
        </div>
      </div>
    </PermissionGuard>
  );
}
