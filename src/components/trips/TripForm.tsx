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
import { useDrivers } from "@/hooks/useDrivers";
import { useRoutes } from "@/hooks/useRoutes";
import { useCreateTrip, useUpdateTrip } from "@/hooks/useTrips";
import {
  CreateTripForm,
  Trip,
  TripStatus,
  UpdateTripForm,
} from "@/types/backend";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

const tripFormSchema = z.object({
  routeId: z.string().min(1, "Route is required"),
  driverId: z.string().optional(),
  scheduledDate: z.string().min(1, "Scheduled date is required"),
  departureTime: z.string().min(1, "Departure time is required"),
  availableSeats: z.number().min(0, "Available seats must be positive"),
  status: z.nativeEnum(TripStatus),
  notes: z.string().optional(),
});

type TripFormData = z.infer<typeof tripFormSchema>;

interface TripFormProps {
  trip?: Trip;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function TripForm({ trip, onSuccess, onCancel }: TripFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!trip;

  const createTripMutation = useCreateTrip();
  const updateTripMutation = useUpdateTrip();

  // Fetch routes for dropdowns
  const { data: routesData, isLoading: routesLoading } = useRoutes({
    limit: 100,
  });

  const routes = Array.isArray(routesData?.data) ? routesData.data : [];

  // Fetch drivers for dropdowns
  const { data: driversData, isLoading: driversLoading } = useDrivers({
    limit: 100,
  });

  const drivers = Array.isArray(driversData?.data) ? driversData.data : [];

  const form = useForm<TripFormData>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: {
      routeId: trip?.routeId || "",
      driverId: trip?.driverId || "",
      scheduledDate: trip?.scheduledDate
        ? new Date(trip.scheduledDate).toISOString().split("T")[0]
        : "",
      departureTime: trip?.departureTime || "",
      availableSeats: trip?.availableSeats || 0,
      status: trip?.status || TripStatus.SCHEDULED,
      notes: trip?.notes || "",
    },
  });

  const onSubmit = async (data: TripFormData) => {
    setIsSubmitting(true);

    try {
      // Create a payload with the correct date format for the backend
      const apiPayload = {
        ...data,
        scheduledDate: data.scheduledDate, // Keep as YYYY-MM-DD string for backend validation
      };

      if (isEditing && trip) {
        await updateTripMutation.mutateAsync({
          id: trip.id,
          data: apiPayload as unknown as UpdateTripForm,
        });
      } else {
        await createTripMutation.mutateAsync(
          apiPayload as unknown as CreateTripForm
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
          {/* Route */}
          <FormField
            control={form.control}
            name="routeId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Route *</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    disabled={routesLoading}
                  >
                    <option value="">Select a route</option>
                    {routes.map((route) => (
                      <option key={route.id} value={route.id}>
                        {route.routeName} ({route.routeCode})
                      </option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Driver */}
          <FormField
            control={form.control}
            name="driverId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Driver</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    disabled={driversLoading}
                  >
                    <option value="">Select a driver (optional)</option>
                    {drivers.map((driver) => (
                      <option key={driver.id} value={driver.id}>
                        Driver #{driver.id.slice(-6)} - {driver.userId}
                      </option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Scheduled Date */}
          <FormField
            control={form.control}
            name="scheduledDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Scheduled Date *</FormLabel>
                <FormControl>
                  <Input type="date" placeholder="Select date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Departure Time */}
          <FormField
            control={form.control}
            name="departureTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Departure Time *</FormLabel>
                <FormControl>
                  <Input type="time" placeholder="Select time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Available Seats */}
          <FormField
            control={form.control}
            name="availableSeats"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Available Seats *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="50"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Status */}
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status *</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    <option value={TripStatus.SCHEDULED}>Scheduled</option>
                    <option value={TripStatus.READY_FOR_BOARDING}>
                      Ready for Boarding
                    </option>
                    <option value={TripStatus.BOARDING}>Boarding</option>
                    <option value={TripStatus.IN_PROGRESS}>In Progress</option>
                    <option value={TripStatus.COMPLETED}>Completed</option>
                    <option value={TripStatus.CANCELLED}>Cancelled</option>
                    <option value={TripStatus.DELAYED}>Delayed</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <textarea
                  placeholder="Add any additional notes about this trip"
                  rows={4}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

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
              "Update Trip"
            ) : (
              "Create Trip"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
