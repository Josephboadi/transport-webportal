"use client";

import { Map } from "@/components/maps/Map";
import {
  PlaceAutocomplete,
  type PlaceResult,
} from "@/components/maps/PlaceAutocomplete";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Location, UpdateLocationForm } from "@/types/backend";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

const locationFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  latitude: z.number(),
  longitude: z.number(),
  locationType: z.enum(["PICKUP", "DROPOFF", "BOTH"]),
  facilities: z.array(z.string()),
  isActive: z.boolean(),
});

type LocationFormData = z.infer<typeof locationFormSchema>;

interface LocationFormProps {
  location?: Location;
  onSubmit: (data: UpdateLocationForm) => Promise<void>;
  isSubmitting?: boolean;
  submitLabel?: string;
}

export function LocationForm({
  location,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Save Location",
}: LocationFormProps) {
  const form = useForm<LocationFormData>({
    resolver: zodResolver(locationFormSchema),
    defaultValues: {
      name: location?.name || "",
      address: location?.address || "",
      latitude: Number(location?.latitude) || 40.7128,
      longitude: Number(location?.longitude) || -74.006,
      locationType: location?.locationType || "BOTH",
      facilities: location?.facilities || [],
      isActive: location?.isActive ?? true,
    },
  });

  const watchedLatitude = form.watch("latitude");
  const watchedLongitude = form.watch("longitude");

  const handlePlaceSelect = (place: PlaceResult) => {
    form.setValue("name", place.name);
    form.setValue("address", place.address);
    form.setValue("latitude", place.lat);
    form.setValue("longitude", place.lng);
  };

  const handleMapClick = (lat: number, lng: number) => {
    form.setValue("latitude", lat);
    form.setValue("longitude", lng);
  };

  const handleSubmit = async (data: LocationFormData) => {
    try {
      await onSubmit(data as UpdateLocationForm);
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter location name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="locationType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select location type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PICKUP">Pickup Only</SelectItem>
                        <SelectItem value="DROPOFF">Dropoff Only</SelectItem>
                        <SelectItem value="BOTH">Pickup & Dropoff</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active Status</FormLabel>
                      <div className="text-sm text-gray-500">
                        Enable this location for bookings
                      </div>
                    </div>
                    <FormControl>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Address and Coordinates */}
            <div className="space-y-4">
              <div>
                <FormLabel>Search Location</FormLabel>
                <PlaceAutocomplete
                  onPlaceSelect={handlePlaceSelect}
                  placeholder="Search for a location..."
                  className="mt-1"
                />
              </div>

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <textarea
                        placeholder="Enter full address"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="latitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Latitude</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          placeholder="40.7128"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value) || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="longitude"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Longitude</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="any"
                          placeholder="-74.0060"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseFloat(e.target.value) || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="space-y-4">
            <FormLabel>Select Location on Map</FormLabel>
            <div className="border rounded-lg overflow-hidden">
              <Map
                center={{ lat: watchedLatitude, lng: watchedLongitude }}
                zoom={15}
                onMapClick={handleMapClick}
                showCenterMarker={true}
                style={{ height: "400px" }}
              />
            </div>
            <p className="text-sm text-gray-600">
              Click on the map to set the exact coordinates, or use the search
              above to find a location. The red marker shows the selected
              position.
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : submitLabel}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
