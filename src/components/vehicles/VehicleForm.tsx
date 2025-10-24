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
import { useCreateVehicle, useUpdateVehicle } from "@/hooks/useVehicles";
import { CreateVehicleForm, UpdateVehicleForm, Vehicle } from "@/types/backend";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

// Schema matching backend validation
const vehicleFormSchema = z.object({
  registrationNumber: z.string().min(1, "Registration number is required"),
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  year: z
    .number()
    .min(1900)
    .max(new Date().getFullYear() + 1, "Invalid year"),
  capacity: z.number().min(1, "Capacity must be at least 1"),
  color: z.string().optional(),
  insurancePolicyNumber: z
    .string()
    .min(1, "Insurance policy number is required"),
  insuranceExpiryDate: z.string().min(1, "Insurance expiry date is required"),
  lastMaintenanceDate: z.string().optional(),
  nextMaintenanceDate: z.string().optional(),
});

type VehicleFormData = z.infer<typeof vehicleFormSchema>;

interface VehicleFormProps {
  vehicle?: Vehicle;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function VehicleForm({
  vehicle,
  onSuccess,
  onCancel,
}: VehicleFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!vehicle;

  const createVehicleMutation = useCreateVehicle();
  const updateVehicleMutation = useUpdateVehicle();

  const form = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleFormSchema),
    defaultValues: {
      registrationNumber: vehicle?.registrationNumber || "",
      make: vehicle?.make || "",
      model: vehicle?.model || "",
      year: vehicle?.year || new Date().getFullYear(),
      capacity: vehicle?.capacity || 1,
      color: vehicle?.color || "",
      insurancePolicyNumber: vehicle?.insurancePolicyNumber || "",
      insuranceExpiryDate: vehicle?.insuranceExpiryDate
        ? new Date(vehicle.insuranceExpiryDate).toISOString().split("T")[0]
        : "",
      lastMaintenanceDate: vehicle?.lastMaintenanceDate
        ? new Date(vehicle.lastMaintenanceDate).toISOString().split("T")[0]
        : "",
      nextMaintenanceDate: vehicle?.nextMaintenanceDate
        ? new Date(vehicle.nextMaintenanceDate).toISOString().split("T")[0]
        : "",
    },
  });

  const onSubmit = async (data: VehicleFormData) => {
    setIsSubmitting(true);

    try {
      if (isEditing && vehicle) {
        // Create payload for update - only include fields that are in updateVehicleSchema
        const updatePayload: Record<string, unknown> = {
          registrationNumber: data.registrationNumber,
          make: data.make,
          model: data.model,
          year: data.year,
          capacity: data.capacity,
          color: data.color,
          insurancePolicyNumber: data.insurancePolicyNumber,
          insuranceExpiryDate: data.insuranceExpiryDate, // Keep as YYYY-MM-DD string
        };

        // Add optional fields only if they have values
        if (data.lastMaintenanceDate) {
          updatePayload.lastMaintenanceDate = data.lastMaintenanceDate;
        }
        if (data.nextMaintenanceDate) {
          updatePayload.nextMaintenanceDate = data.nextMaintenanceDate;
        }

        await updateVehicleMutation.mutateAsync({
          id: vehicle.id,
          data: updatePayload as unknown as UpdateVehicleForm,
        });
      } else {
        // Create payload for create - match createVehicleSchema exactly
        const createPayload: Record<string, unknown> = {
          registrationNumber: data.registrationNumber,
          make: data.make,
          model: data.model,
          year: data.year,
          capacity: data.capacity,
          color: data.color,
          insurancePolicyNumber: data.insurancePolicyNumber,
          insuranceExpiryDate: data.insuranceExpiryDate, // Keep as YYYY-MM-DD string
        };

        // Add optional fields only if they have values
        if (data.lastMaintenanceDate) {
          createPayload.lastMaintenanceDate = data.lastMaintenanceDate;
        }
        if (data.nextMaintenanceDate) {
          createPayload.nextMaintenanceDate = data.nextMaintenanceDate;
        }

        await createVehicleMutation.mutateAsync(
          createPayload as unknown as CreateVehicleForm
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
          {/* Registration Number */}
          <FormField
            control={form.control}
            name="registrationNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Registration Number *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter registration number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Make */}
          <FormField
            control={form.control}
            name="make"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Make *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter make (e.g., Toyota)" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Model */}
          <FormField
            control={form.control}
            name="model"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Model *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter model (e.g., Hiace)" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Year */}
          <FormField
            control={form.control}
            name="year"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    placeholder="2023"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Capacity */}
          <FormField
            control={form.control}
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacity (Seats) *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    placeholder="50"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Color */}
          <FormField
            control={form.control}
            name="color"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Color</FormLabel>
                <FormControl>
                  <Input placeholder="Enter color (optional)" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Insurance Policy Number */}
          <FormField
            control={form.control}
            name="insurancePolicyNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Insurance Policy Number *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter insurance policy number"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Insurance Expiry Date */}
          <FormField
            control={form.control}
            name="insuranceExpiryDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Insurance Expiry Date *</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Last Maintenance Date */}
          <FormField
            control={form.control}
            name="lastMaintenanceDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Maintenance Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Next Maintenance Date */}
          <FormField
            control={form.control}
            name="nextMaintenanceDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Next Maintenance Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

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
              "Update Vehicle"
            ) : (
              "Create Vehicle"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
