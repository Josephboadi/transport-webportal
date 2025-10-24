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
import { useLocations } from "@/hooks/useLocations";
import { useUpdateRoute } from "@/hooks/useRoutes";
import { Route, UpdateRouteForm } from "@/types/backend";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Textarea } from "../ui/textarea";

const routeFormSchema = z.object({
  routeName: z.string().min(1, "Route name is required"),
  routeCode: z.string().min(1, "Route description is required"),
  description: z.string().min(1, "Route code is required"),
  estimatedDurationMinutes: z.number().min(0, "Duration must be positive"),
  maxCapacity: z.number().min(1, "Capacity must be at least 1"),
  operatingDays: z
    .array(z.number())
    .min(1, "At least one operating day is required"),
  departureTimes: z
    .array(z.string())
    .min(1, "At least one departure time is required"),
  basePrice: z.number().min(0, "Base price must be positive"),
  perStopPrice: z.number().min(0, "Per stop price must be positive"),
  distanceBasedPricing: z.boolean(),
  isActive: z.boolean(),
  createdBy: z.string(),
  pickupLocations: z.array(
    z.object({
      locationId: z.string(),
      sequenceOrder: z.number(),
      locationType: z.literal("PICKUP"),
      estimatedArrival: z.string().optional(),
    })
  ),
  dropoffLocations: z.array(
    z.object({
      locationId: z.string(),
      sequenceOrder: z.number(),
      locationType: z.literal("DROPOFF"),
      estimatedArrival: z.string().optional(),
    })
  ),
});

type RouteFormData = z.infer<typeof routeFormSchema>;

interface RouteFormProps {
  route?: Route;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function RouteForm({ route, onSuccess, onCancel }: RouteFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!route;

  const updateRouteMutation = useUpdateRoute();

  // Fetch locations for dropdowns
  const { data: locationsData, isLoading: locationsLoading } = useLocations({
    limit: 100,
  });

  const locations = Array.isArray(locationsData?.data)
    ? locationsData.data
    : [];

  console.log("Route Edit form========================================", route);
  const plocations = route?.locations
    ?.map((dat) => {
      if (dat.pickupId) {
        return {
          locationId: dat.pickupId!,
          sequenceOrder: dat.sequenceOrder!,
          locationType: "PICKUP" as const,
          estimatedArrival: dat?.estimatedArrival,
        };
      }
    })
    .filter(Boolean);

  const dlocations = route?.locations
    ?.map((dat) => {
      if (dat.dropoffId) {
        return {
          locationId: dat.dropoffId!,
          sequenceOrder: dat.sequenceOrder!,
          locationType: "DROPOFF" as const,
          estimatedArrival: dat?.estimatedArrival,
        };
      }
    })
    .filter(Boolean);

  const form = useForm<RouteFormData>({
    resolver: zodResolver(routeFormSchema),
    defaultValues: {
      routeName: route?.routeName || "",
      routeCode: route?.routeCode || "",
      description: route?.description || "",
      estimatedDurationMinutes: route?.estimatedDurationMinutes || 0,
      maxCapacity: route?.maxCapacity || 0,
      operatingDays: route?.operatingDays || [],
      departureTimes: route?.departureTimes || [],
      basePrice: route?.basePrice || 0,
      perStopPrice: route?.perStopPrice || 0,
      distanceBasedPricing: route?.distanceBasedPricing || false,
      isActive: route?.isActive ?? true,
      createdBy: route?.createdBy || "admin",
      pickupLocations: plocations || [],
      dropoffLocations: dlocations || [],
    },
  });

  const onSubmit = async (data: RouteFormData) => {
    setIsSubmitting(true);

    try {
      if (isEditing && route) {
        await updateRouteMutation.mutateAsync({
          id: route.id,
          data: data as UpdateRouteForm,
        });
      }

      onSuccess?.();
    } catch (error) {
      console.error("Form submission error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMultiSelectChange = (
    name: keyof RouteFormData,
    selectedOptions: string[]
  ) => {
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
      form.setValue("operatingDays", days);
    } else if (name === "pickupLocations") {
      const pickupLocations = selectedOptions.map((locationId, index) => ({
        locationId,
        sequenceOrder: index + 1,
        locationType: "PICKUP" as const,
      }));
      form.setValue("pickupLocations", pickupLocations);
    } else if (name === "dropoffLocations") {
      const dropoffLocations = selectedOptions.map((locationId, index) => ({
        locationId,
        sequenceOrder: index + 1,
        locationType: "DROPOFF" as const,
      }));
      form.setValue("dropoffLocations", dropoffLocations);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Route Name */}
          <FormField
            control={form.control}
            name="routeName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Route Name *</FormLabel>
                <FormControl>
                  <Input placeholder="Downtown to Airport" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Route Code */}
          <FormField
            control={form.control}
            name="routeCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Route Code *</FormLabel>
                <FormControl>
                  <Input placeholder="DTN-AIR" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Route Description */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Route Name *</FormLabel>
                <FormControl>
                  <Textarea placeholder="Description of route" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Max Capacity */}
          <FormField
            control={form.control}
            name="maxCapacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Max Capacity *</FormLabel>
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

          {/* Estimated Duration */}
          <FormField
            control={form.control}
            name="estimatedDurationMinutes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estimated Duration (minutes) *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="60"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Base Price */}
          <FormField
            control={form.control}
            name="basePrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Base Price *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="10.00"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Per Stop Price */}
          <FormField
            control={form.control}
            name="perStopPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Per Stop Price *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="2.00"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Operating Days */}
        <FormField
          control={form.control}
          name="operatingDays"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Operating Days *</FormLabel>
              <select
                multiple
                value={field.value.map((day) => {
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
              >
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
                <option value="Saturday">Saturday</option>
                <option value="Sunday">Sunday</option>
              </select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Departure Times */}
        <FormField
          control={form.control}
          name="departureTimes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Departure Times *</FormLabel>
              <FormControl>
                <Input
                  placeholder="08:00, 12:00, 16:00"
                  value={field.value.join(", ")}
                  onChange={(e) => {
                    const times = e.target.value
                      .split(",")
                      .map((time) => time.trim())
                      .filter((time) => time);
                    field.onChange(times);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Distance Based Pricing */}
        <FormField
          control={form.control}
          name="distanceBasedPricing"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Distance Based Pricing</FormLabel>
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
                  Enable distance-based pricing
                </span>
              </div>
            </FormItem>
          )}
        />

        {/* Pickup Locations */}
        <FormField
          control={form.control}
          name="pickupLocations"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pickup Locations *</FormLabel>
              <select
                multiple
                value={field.value.map((loc) => loc.locationId)}
                onChange={(e) => {
                  const selectedOptions = Array.from(
                    e.target.selectedOptions,
                    (option) => option.value
                  );
                  handleMultiSelectChange("pickupLocations", selectedOptions);
                }}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Dropoff Locations */}
        <FormField
          control={form.control}
          name="dropoffLocations"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dropoff Locations *</FormLabel>
              <select
                multiple
                value={field.value.map((loc) => loc.locationId)}
                onChange={(e) => {
                  const selectedOptions = Array.from(
                    e.target.selectedOptions,
                    (option) => option.value
                  );
                  handleMultiSelectChange("dropoffLocations", selectedOptions);
                }}
                className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                Updating...
              </>
            ) : (
              "Update Route"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
