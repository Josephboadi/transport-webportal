/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useCreateDriver, useUpdateDriver } from "@/hooks/useDrivers";
import { useUsers } from "@/hooks/useUsers";
import { useVehicles } from "@/hooks/useVehicles";
import {
  CreateDriverForm,
  Driver,
  DriverStatus,
  UpdateDriverForm,
  User,
  Vehicle,
} from "@/types/backend";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

// Background check status options for consistency
const BACKGROUND_CHECK_STATUS_OPTIONS = [
  { value: "", label: "Select status" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "EXPIRED", label: "Expired" },
  { value: "NOT_REQUIRED", label: "Not Required" },
];

// Schema matching backend validation
const driverFormSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  licenseNumber: z.string().min(1, "License number is required"),
  licenseExpiryDate: z.string().min(1, "License expiry date is required"),
  emergencyContactName: z.string().min(1, "Emergency contact name is required"),
  emergencyContactPhone: z
    .string()
    .min(1, "Emergency contact phone is required")
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format"),
  backgroundCheckDate: z.string().optional(),
  backgroundCheckStatus: z.string().max(50).optional(),
  vehicleId: z.string().optional(),
  status: z.nativeEnum(DriverStatus).optional(),
  isActive: z.boolean().optional(),
});

type DriverFormData = z.infer<typeof driverFormSchema>;

interface DriverFormProps {
  driver?: Driver;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function DriverForm({ driver, onSuccess, onCancel }: DriverFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const isEditing = !!driver;

  const createDriverMutation = useCreateDriver();
  const updateDriverMutation = useUpdateDriver();

  // Fetch users for the dropdown
  const { data: usersData, isLoading: usersLoading } = useUsers({
    limit: 100,
    filters: {
      search: userSearchTerm,
      userType: "PASSENGER", // Only show passengers who can become drivers
    },
  });

  const users = useMemo(() => {
    return Array.isArray(usersData?.data) ? usersData.data : [];
  }, [usersData]);

  // Fetch vehicles for dropdown
  const { data: vehiclesData, isLoading: vehiclesLoading } = useVehicles({
    limit: 100,
    search: "", // Get all vehicles
  });

  const vehicles = useMemo(() => {
    return Array.isArray(vehiclesData?.data) ? vehiclesData.data : [];
  }, [vehiclesData]);

  const form = useForm<DriverFormData>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: {
      userId: driver?.userId || "",
      licenseNumber: driver?.licenseNumber || "",
      licenseExpiryDate: driver?.licenseExpiryDate
        ? new Date(driver.licenseExpiryDate).toISOString().split("T")[0]
        : "",
      emergencyContactName: driver?.emergencyContactName || "",
      emergencyContactPhone: driver?.emergencyContactPhone || "",
      backgroundCheckDate: driver?.backgroundCheckDate
        ? new Date(driver.backgroundCheckDate).toISOString().split("T")[0]
        : "",
      backgroundCheckStatus: driver?.backgroundCheckStatus || "",
      vehicleId: driver?.vehicleId || "",
      status: driver?.status || DriverStatus.AVAILABLE,
      isActive: driver?.isActive ?? true,
    },
  });

  const onSubmit = async (data: DriverFormData) => {
    setIsSubmitting(true);

    try {
      if (isEditing && driver) {
        // Create payload for update - only include fields that are in updateDriverSchema
        const updatePayload: any = {
          licenseNumber: data.licenseNumber,
          licenseExpiryDate: data.licenseExpiryDate, // Keep as YYYY-MM-DD string
          emergencyContactName: data.emergencyContactName,
          emergencyContactPhone: data.emergencyContactPhone,
        };

        // Add optional fields only if they have values
        if (data.vehicleId) updatePayload.vehicleId = data.vehicleId;
        if (data.status) updatePayload.status = data.status;
        if (data.backgroundCheckDate)
          updatePayload.backgroundCheckDate = data.backgroundCheckDate;
        if (data.backgroundCheckStatus)
          updatePayload.backgroundCheckStatus = data.backgroundCheckStatus;
        if (typeof data.isActive === "boolean")
          updatePayload.isActive = data.isActive;

        await updateDriverMutation.mutateAsync({
          id: driver.id,
          data: updatePayload as unknown as UpdateDriverForm,
        });
      } else {
        // Create payload for create - match createDriverSchema exactly
        const createPayload: any = {
          userId: data.userId,
          licenseNumber: data.licenseNumber,
          licenseExpiryDate: data.licenseExpiryDate, // Keep as YYYY-MM-DD string
          emergencyContactName: data.emergencyContactName,
          emergencyContactPhone: data.emergencyContactPhone,
        };

        // Add optional fields only if they have values
        if (data.backgroundCheckDate)
          createPayload.backgroundCheckDate = data.backgroundCheckDate;
        if (data.backgroundCheckStatus)
          createPayload.backgroundCheckStatus = data.backgroundCheckStatus;

        await createDriverMutation.mutateAsync(
          createPayload as unknown as CreateDriverForm
        );
      }

      onSuccess?.();
    } catch (error) {
      console.error("Form submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* User ID - Only show for create */}
          {!isEditing && (
            <FormField
              control={form.control}
              name="userId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>User *</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search for a user..."
                          value={userSearchTerm}
                          onChange={(e) => {
                            setUserSearchTerm(e.target.value);
                            setShowUserDropdown(true);
                          }}
                          onFocus={() => setShowUserDropdown(true)}
                          className="mt-1 block w-full py-2 pl-10 pr-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      {showUserDropdown && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                          {usersLoading ? (
                            <div className="p-3 text-sm text-gray-500">
                              Loading users...
                            </div>
                          ) : users.length === 0 ? (
                            <div className="p-3 text-sm text-gray-500">
                              No users found
                            </div>
                          ) : (
                            users.map((user: User) => (
                              <div
                                key={user.id}
                                className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                onClick={() => {
                                  field.onChange(user.id);
                                  setUserSearchTerm(
                                    `${user.firstName} ${user.lastName} (${user.email})`
                                  );
                                  setShowUserDropdown(false);
                                }}
                              >
                                <div className="font-medium">
                                  {user.firstName} {user.lastName}
                                </div>
                                <div className="text-gray-500">
                                  {user.email}
                                </div>
                                <div className="text-xs text-gray-400">
                                  ID: {user.id.slice(-6)}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* License Number */}
          <FormField
            control={form.control}
            name="licenseNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>License Number *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter license number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* License Expiry Date */}
          <FormField
            control={form.control}
            name="licenseExpiryDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>License Expiry Date *</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Emergency Contact Name */}
          <FormField
            control={form.control}
            name="emergencyContactName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Emergency Contact Name *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter emergency contact name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Emergency Contact Phone */}
          <FormField
            control={form.control}
            name="emergencyContactPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Emergency Contact Phone *</FormLabel>
                <FormControl>
                  <Input type="tel" placeholder="+1234567890" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Vehicle ID - Only show for edit */}
          {isEditing && (
            <FormField
              control={form.control}
              name="vehicleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vehicle</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="">Select a vehicle (optional)</option>
                      {vehiclesLoading ? (
                        <option>Loading vehicles...</option>
                      ) : vehicles.length === 0 ? (
                        <option>No vehicles available</option>
                      ) : (
                        vehicles.map((vehicle: Vehicle) => (
                          <option key={vehicle.id} value={vehicle.id}>
                            {vehicle.make} {vehicle.model} (
                            {vehicle.registrationNumber}) - {vehicle.capacity}{" "}
                            seats
                          </option>
                        ))
                      )}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Status - Only show for edit */}
          {isEditing && (
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value={DriverStatus.AVAILABLE}>Available</option>
                      <option value={DriverStatus.ON_TRIP}>On Trip</option>
                      <option value={DriverStatus.OFF_DUTY}>Off Duty</option>
                      <option value={DriverStatus.SUSPENDED}>Suspended</option>
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Background Check Date */}
          <FormField
            control={form.control}
            name="backgroundCheckDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Background Check Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Background Check Status */}
          <FormField
            control={form.control}
            name="backgroundCheckStatus"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Background Check Status</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    {BACKGROUND_CHECK_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Active Status - Only show for edit */}
        {isEditing && (
          <FormField
            control={form.control}
            name="isActive"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Active Status</FormLabel>
                <FormControl>
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                </FormControl>
                <div className="ml-2">
                  <span className="text-sm text-gray-700">
                    Driver is active and can accept trips
                  </span>
                </div>
              </FormItem>
            )}
          />
        )}

        {/* Form Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="min-w-[120px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditing ? "Updating..." : "Creating..."}
              </>
            ) : isEditing ? (
              "Update Driver"
            ) : (
              "Create Driver"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
