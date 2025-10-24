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
import { useCreateBooking, useUpdateBooking } from "@/hooks/useBookings";
import { useRoutes } from "@/hooks/useRoutes";
import { useTrips } from "@/hooks/useTrips";
import {
  Booking,
  BookingStatus,
  PaymentStatus,
  UpdateBookingForm,
} from "@/types/backend";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

const bookingFormSchema = z.object({
  tripId: z.string().min(1, "Trip is required"),
  pickupLocationId: z.string().min(1, "Pickup location is required"),
  dropoffLocationId: z.string().min(1, "Dropoff location is required"),
  specialRequirements: z.array(z.string()).optional(),
  bookingStatus: z.nativeEnum(BookingStatus).optional(),
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  price: z.number().min(0, "Price must be positive").optional(),
});

type BookingFormData = z.infer<typeof bookingFormSchema>;

interface BookingFormProps {
  booking?: Booking;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function BookingForm({
  booking,
  onSuccess,
  onCancel,
}: BookingFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState<string>("");
  const isEditing = !!booking;

  const createBookingMutation = useCreateBooking();
  const updateBookingMutation = useUpdateBooking();

  // Fetch routes for dropdowns
  const { data: routesData, isLoading: routesLoading } = useRoutes({
    limit: 100,
  });

  const routes = Array.isArray(routesData?.data) ? routesData.data : [];

  // Fetch trips for dropdowns
  const { data: tripsData, isLoading: tripsLoading } = useTrips({
    limit: 100,
  });

  const trips = Array.isArray(tripsData?.data) ? tripsData.data : [];

  // Filter trips by selected route
  const availableTrips = selectedTripId
    ? trips.filter((trip) => trip.routeId === selectedTripId)
    : trips;

  // Get selected trip details
  const selectedTrip = trips.find((trip) => trip.id === selectedTripId);

  // Get route locations for selected trip
  const selectedRoute = routes.find(
    (route) => route.id === selectedTrip?.routeId
  );
  const routeLocations = selectedRoute?.locations || [];

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      tripId: booking?.tripId || "",
      pickupLocationId: booking?.pickupLocationId || "",
      dropoffLocationId: booking?.dropoffLocationId || "",
      specialRequirements: booking?.specialRequirements || [],
      bookingStatus: booking?.bookingStatus || BookingStatus.CONFIRMED,
      paymentStatus: booking?.paymentStatus || PaymentStatus.PENDING,
      price: booking?.price || 0,
    },
  });

  const watchedTripId = form.watch("tripId");
  const watchedPickupLocationId = form.watch("pickupLocationId");
  const watchedDropoffLocationId = form.watch("dropoffLocationId");

  // Update selected trip when tripId changes
  useEffect(() => {
    if (watchedTripId) {
      setSelectedTripId(watchedTripId);
    }
  }, [watchedTripId]);

  // Calculate price based on route pricing
  useEffect(() => {
    if (
      selectedTrip &&
      selectedRoute &&
      watchedPickupLocationId &&
      watchedDropoffLocationId
    ) {
      const basePrice = selectedRoute.basePrice;
      const perStopPrice = selectedRoute.perStopPrice;

      // Find the sequence order of pickup and dropoff locations
      const pickupLocation = routeLocations.find(
        (loc) => loc.id === watchedPickupLocationId
      );
      const dropoffLocation = routeLocations.find(
        (loc) => loc.id === watchedDropoffLocationId
      );

      if (pickupLocation && dropoffLocation) {
        const stopsCount = Math.abs(
          dropoffLocation.sequenceOrder - pickupLocation.sequenceOrder
        );
        const calculatedPrice = basePrice + stopsCount * perStopPrice;
        form.setValue("price", calculatedPrice);
      }
    }
  }, [
    selectedTrip,
    selectedRoute,
    watchedPickupLocationId,
    watchedDropoffLocationId,
    form,
  ]);

  const onSubmit = async (data: BookingFormData) => {
    setIsSubmitting(true);

    try {
      const apiPayload = {
        ...data,
        // Keep as-is for backend compatibility
      };

      if (isEditing && booking) {
        await updateBookingMutation.mutateAsync({
          id: booking.id,
          data: apiPayload as unknown as UpdateBookingForm,
        });
      } else {
        await createBookingMutation.mutateAsync(
          apiPayload as unknown as Partial<Booking>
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
          {/* Trip Selection */}
          <FormField
            control={form.control}
            name="tripId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Trip *</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    disabled={tripsLoading}
                  >
                    <option value="">Select a trip</option>
                    {trips.map((trip) => {
                      const route = routes.find((r) => r.id === trip.routeId);
                      return (
                        <option key={trip.id} value={trip.id}>
                          {route?.routeName} ({route?.routeCode}) -{" "}
                          {trip.departureTime} -{" "}
                          {format(new Date(trip.scheduledDate), "MMM d, yyyy")}
                        </option>
                      );
                    })}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Booking Status (Edit only) */}
          {isEditing && (
            <FormField
              control={form.control}
              name="bookingStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Booking Status *</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value={BookingStatus.CONFIRMED}>Confirmed</option>
                      <option value={BookingStatus.BOARDED}>Boarded</option>
                      <option value={BookingStatus.COMPLETED}>Completed</option>
                      <option value={BookingStatus.CANCELLED}>Cancelled</option>
                      <option value={BookingStatus.NO_SHOW}>No Show</option>
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        {selectedTrip && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pickup Location */}
            <FormField
              control={form.control}
              name="pickupLocationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pickup Location *</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="">Select pickup location</option>
                      {routeLocations.map((location) => (
                        <option
                          key={location.id}
                          value={
                            location.pickup?.id ||
                            location.dropoff?.id ||
                            location.id
                          }
                        >
                          {location.pickup?.name || location.dropoff?.name}{" "}
                          (Stop {location.sequenceOrder})
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Dropoff Location */}
            <FormField
              control={form.control}
              name="dropoffLocationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dropoff Location *</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value="">Select dropoff location</option>
                      {routeLocations.map((location) => (
                        <option
                          key={location.id}
                          value={
                            location.pickup?.id ||
                            location.dropoff?.id ||
                            location.id
                          }
                        >
                          {location.pickup?.name || location.dropoff?.name}{" "}
                          (Stop {location.sequenceOrder})
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Price (Read-only, calculated automatically) */}
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...field}
                  readOnly
                  className="bg-gray-50"
                />
              </FormControl>
              <p className="text-xs text-gray-500 mt-1">
                Price is automatically calculated based on route and selected
                stops
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Payment Status (Edit only) */}
        {isEditing && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="paymentStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Status *</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    >
                      <option value={PaymentStatus.PENDING}>Pending</option>
                      <option value={PaymentStatus.COMPLETED}>Completed</option>
                      <option value={PaymentStatus.FAILED}>Failed</option>
                      <option value={PaymentStatus.REFUNDED}>Refunded</option>
                      <option value={PaymentStatus.PARTIALLY_REFUNDED}>
                        Partially Refunded
                      </option>
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Special Requirements */}
            <FormField
              control={form.control}
              name="specialRequirements"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Special Requirements</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter any special requirements"
                      value={field.value?.join(", ") || ""}
                      onChange={(e) => {
                        const requirements = e.target.value
                          .split(",")
                          .map((req) => req.trim())
                          .filter((req) => req.length > 0);
                        field.onChange(requirements);
                      }}
                    />
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">
                    Enter comma-separated values for multiple requirements
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Trip Details */}
        {selectedTrip && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-gray-900 mb-2">
              Trip Details
            </h3>
            <div className="text-sm text-gray-600 space-y-1">
              <p>
                <strong>Route:</strong> {selectedRoute?.routeName} (
                {selectedRoute?.routeCode})
              </p>
              <p>
                <strong>Date:</strong>{" "}
                {format(new Date(selectedTrip.scheduledDate), "MMMM d, yyyy")}
              </p>
              <p>
                <strong>Time:</strong> {selectedTrip.departureTime}
              </p>
              <p>
                <strong>Available Seats:</strong> {selectedTrip.availableSeats}
              </p>
              <p>
                <strong>Driver:</strong>{" "}
                {selectedTrip.driverId ? "Assigned" : "Not assigned"}
              </p>
            </div>
          </div>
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
              "Update Booking"
            ) : (
              "Create Booking"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
