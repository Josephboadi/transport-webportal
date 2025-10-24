import { z } from "zod";

// User validation schemas
export const userCreateSchema = z.object({
  firstName: z
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be less than 50 characters"),
  lastName: z
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be less than 50 characters"),
  email: z.string().email("Invalid email address"),
  phoneNumber: z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number")
    .optional(),
  userType: z.enum(["PASSENGER", "DRIVER", "ADMIN"]),
  profileImageUrl: z.string().url("Invalid URL").optional(),
  dateOfBirth: z
    .string()
    .refine((date) => {
      const parsedDate = new Date(date);
      const now = new Date();
      const minDate = new Date(
        now.getFullYear() - 100,
        now.getMonth(),
        now.getDate()
      );
      const maxDate = new Date(
        now.getFullYear() - 16,
        now.getMonth(),
        now.getDate()
      );
      return parsedDate >= minDate && parsedDate <= maxDate;
    }, "Must be between 16 and 100 years old")
    .optional(),
});

export const userUpdateSchema = userCreateSchema.partial();

// Route validation schemas
export const routeCreateSchema = z.object({
  routeName: z
    .string()
    .min(3, "Route name must be at least 3 characters")
    .max(100, "Route name must be less than 100 characters"),
  routeCode: z
    .string()
    .min(2, "Route code must be at least 2 characters")
    .max(10, "Route code must be less than 10 characters"),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional(),
  basePrice: z
    .number()
    .min(0, "Base price must be positive")
    .max(10000, "Base price must be less than 10000"),
  perStopPrice: z
    .number()
    .min(0, "Per stop price must be positive")
    .max(1000, "Per stop price must be less than 1000"),
  estimatedDurationMinutes: z
    .number()
    .min(5, "Duration must be at least 5 minutes")
    .max(480, "Duration must be less than 8 hours"),
  isActive: z.boolean().default(true),
  stops: z
    .array(
      z.object({
        name: z
          .string()
          .min(1, "Stop name is required")
          .max(100, "Stop name must be less than 100 characters"),
        address: z
          .string()
          .min(5, "Address must be at least 5 characters")
          .max(200, "Address must be less than 200 characters"),
        latitude: z
          .number()
          .min(-90, "Invalid latitude")
          .max(90, "Invalid latitude"),
        longitude: z
          .number()
          .min(-180, "Invalid longitude")
          .max(180, "Invalid longitude"),
        estimatedArrivalTime: z.string().optional(),
      })
    )
    .min(2, "Route must have at least 2 stops")
    .max(20, "Route cannot have more than 20 stops"),
});

export const routeUpdateSchema = routeCreateSchema.partial();

// Driver validation schemas
export const driverCreateSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
  licenseNumber: z
    .string()
    .min(5, "License number must be at least 5 characters")
    .max(20, "License number must be less than 20 characters"),
  licenseExpiryDate: z.string().refine((date) => {
    const expiryDate = new Date(date);
    const now = new Date();
    return expiryDate > now;
  }, "License must not be expired"),
  vehicleType: z.enum(["SEDAN", "SUV", "VAN", "BUS", "MOTORCYCLE"]),
  vehicleMake: z
    .string()
    .min(2, "Vehicle make must be at least 2 characters")
    .max(50, "Vehicle make must be less than 50 characters"),
  vehicleModel: z
    .string()
    .min(2, "Vehicle model must be at least 2 characters")
    .max(50, "Vehicle model must be less than 50 characters"),
  vehicleYear: z
    .number()
    .min(1900, "Invalid vehicle year")
    .max(new Date().getFullYear() + 1, "Invalid vehicle year"),
  vehicleColor: z
    .string()
    .min(2, "Vehicle color must be at least 2 characters")
    .max(30, "Vehicle color must be less than 30 characters"),
  vehiclePlateNumber: z
    .string()
    .min(5, "Plate number must be at least 5 characters")
    .max(15, "Plate number must be less than 15 characters"),
  maxPassengers: z
    .number()
    .min(1, "Max passengers must be at least 1")
    .max(50, "Max passengers must be less than 50"),
  isActive: z.boolean().default(true),
});

export const driverUpdateSchema = driverCreateSchema.partial();

// Trip validation schemas
export const tripCreateSchema = z.object({
  routeId: z.string().uuid("Invalid route ID"),
  driverId: z.string().uuid("Invalid driver ID").optional(),
  scheduledDate: z.string().refine((date) => {
    const scheduledDate = new Date(date);
    const now = new Date();
    return scheduledDate >= now;
  }, "Scheduled date must be in the future"),
  departureTime: z
    .string()
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:MM)"),
  estimatedDurationMinutes: z
    .number()
    .min(5, "Duration must be at least 5 minutes")
    .max(480, "Duration must be less than 8 hours"),
  availableSeats: z
    .number()
    .min(1, "Available seats must be at least 1")
    .max(100, "Available seats must be less than 100"),
  basePrice: z
    .number()
    .min(0, "Base price must be positive")
    .max(10000, "Base price must be less than 10000"),
  status: z.enum(["SCHEDULED", "CANCELLED", "COMPLETED"]).default("SCHEDULED"),
});

export const tripUpdateSchema = tripCreateSchema.partial();

// Booking validation schemas
export const bookingCreateSchema = z.object({
  tripId: z.string().uuid("Invalid trip ID"),
  userId: z.string().uuid("Invalid user ID"),
  pickupLocationId: z.string().uuid("Invalid pickup location ID"),
  dropoffLocationId: z.string().uuid("Invalid dropoff location ID"),
  seatNumbers: z
    .array(z.number().int().min(1).max(100))
    .min(1, "At least one seat must be selected"),
  passengerCount: z
    .number()
    .min(1, "Passenger count must be at least 1")
    .max(50, "Passenger count must be less than 50"),
  specialRequirements: z
    .array(
      z
        .string()
        .max(200, "Special requirement must be less than 200 characters")
    )
    .max(10, "Cannot have more than 10 special requirements")
    .optional(),
  price: z
    .number()
    .min(0, "Price must be positive")
    .max(10000, "Price must be less than 10000"),
});

export const bookingUpdateSchema = bookingCreateSchema.partial();

// Payment validation schemas
export const paymentCreateSchema = z.object({
  bookingId: z.string().uuid("Invalid booking ID"),
  amount: z
    .number()
    .min(0.01, "Amount must be at least 0.01")
    .max(10000, "Amount must be less than 10000"),
  currency: z
    .string()
    .length(3, "Currency must be 3 characters")
    .default("USD"),
  paymentMethod: z.enum(["CREDIT_CARD", "DEBIT_CARD", "PAYPAL", "STRIPE"]),
  transactionReference: z
    .string()
    .min(5, "Transaction reference must be at least 5 characters")
    .max(100, "Transaction reference must be less than 100 characters"),
});

export const paymentRefundSchema = z.object({
  amount: z
    .number()
    .min(0.01, "Refund amount must be at least 0.01")
    .max(10000, "Refund amount must be less than 10000"),
  reason: z
    .string()
    .min(5, "Refund reason must be at least 5 characters")
    .max(500, "Refund reason must be less than 500 characters"),
});

// Notification validation schemas
export const notificationCreateSchema = z.object({
  userId: z.string().uuid("Invalid user ID").optional(),
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters"),
  message: z
    .string()
    .min(5, "Message must be at least 5 characters")
    .max(1000, "Message must be less than 1000 characters"),
  type: z.enum([
    "INFO",
    "SUCCESS",
    "WARNING",
    "ERROR",
    "BOOKING",
    "PAYMENT",
    "TRIP",
    "SYSTEM",
  ]),
  isGlobal: z.boolean().default(false),
});

export const notificationBulkSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters"),
  message: z
    .string()
    .min(5, "Message must be at least 5 characters")
    .max(1000, "Message must be less than 1000 characters"),
  type: z.enum([
    "INFO",
    "SUCCESS",
    "WARNING",
    "ERROR",
    "BOOKING",
    "PAYMENT",
    "TRIP",
    "SYSTEM",
  ]),
  userIds: z.array(z.string().uuid("Invalid user ID")).optional(),
  isGlobal: z.boolean().default(false),
});

// Permission validation schemas
export const permissionCreateSchema = z.object({
  name: z
    .string()
    .min(3, "Permission name must be at least 3 characters")
    .max(50, "Permission name must be less than 50 characters"),
  description: z
    .string()
    .min(5, "Description must be at least 5 characters")
    .max(200, "Description must be less than 200 characters"),
  resource: z
    .string()
    .min(2, "Resource must be at least 2 characters")
    .max(50, "Resource must be less than 50 characters"),
  action: z.enum(["CREATE", "READ", "UPDATE", "DELETE"]),
});

export const permissionUpdateSchema = permissionCreateSchema.partial();

// Generic validation helpers
export const paginationSchema = z.object({
  page: z.number().int().min(1, "Page must be at least 1").default(1),
  limit: z
    .number()
    .int()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit must be less than 100")
    .default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const searchSchema = z.object({
  query: z
    .string()
    .min(1, "Search query must be at least 1 character")
    .max(100, "Search query must be less than 100 characters"),
  filters: z.record(z.string(), z.any()).optional(),
});

// Export validation
export type ValidationErrors = Record<string, string[]>;

export function formatValidationErrors(error: z.ZodError): ValidationErrors {
  const errors: ValidationErrors = {};

  if (error.issues) {
    error.issues.forEach((err) => {
      const path = err.path.join(".");
      if (!errors[path]) {
        errors[path] = [];
      }
      errors[path].push(err.message);
    });
  }

  return errors;
}

export function validateFormData<T>(
  schema: z.ZodSchema<T>,
  formData: FormData
): { data: T; errors: ValidationErrors } {
  const data: Record<string, unknown> = {};

  for (const [key, value] of formData.entries()) {
    if (value === "on") {
      data[key] = true;
    } else if (value === "off") {
      data[key] = false;
    } else if (!isNaN(Number(value))) {
      data[key] = Number(value);
    } else {
      data[key] = value;
    }
  }

  const result = schema.safeParse(data);

  if (result.success) {
    return { data: result.data, errors: {} };
  }

  return {
    data: data as T,
    errors: formatValidationErrors(result.error),
  };
}
