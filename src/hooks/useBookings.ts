import {
  cancelBookingClient,
  confirmBookingClient,
  createBookingClient,
  getBookingClient,
  getBookingsClient,
  updateBookingClient,
  updateBookingStatusClient,
  updatePaymentStatusClient,
} from "@/lib/bookings-api";
import { Booking, UpdateBookingForm } from "@/types/backend";
import {
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";

interface PaginationMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

interface FetchBookingsParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: Record<string, unknown>;
}

// Query keys
export const bookingKeys = {
  all: ["bookings"] as const,
  lists: () => [...bookingKeys.all, "list"] as const,
  list: (params: FetchBookingsParams) =>
    [...bookingKeys.lists(), params] as const,
  details: () => [...bookingKeys.all, "detail"] as const,
  detail: (id: string) => [...bookingKeys.details(), id] as const,
};

// Hook for fetching bookings with pagination, search, and filters
export function useBookings(
  params: FetchBookingsParams = {},
  options?: Omit<
    UseQueryOptions<
      { data: Booking[]; meta?: PaginationMeta },
      Error,
      { data: Booking[]; meta?: PaginationMeta }
    >,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: bookingKeys.list(params),
    queryFn: async () => {
      const result = await getBookingsClient(params);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch bookings");
      }
      return { data: result.data || [], meta: result.meta };
    },
    ...options,
  });
}

// Hook for fetching a single booking
export function useBooking(
  id: string,
  options?: Omit<
    UseQueryOptions<Booking, Error, Booking>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: async () => {
      const result = await getBookingClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch booking");
      }
      if (!result.data) {
        throw new Error("Booking not found");
      }
      return result.data;
    },
    enabled: !!id,
    ...options,
  });
}

// Hook for creating a booking
export function useCreateBooking(
  options?: UseMutationOptions<Booking, Error, Partial<Booking>>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<Booking>) => {
      const result = await createBookingClient(data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to create booking");
      }
      if (!result.data) {
        throw new Error("Failed to create booking");
      }
      return result.data;
    },
    onSuccess: (newBooking) => {
      // Invalidate and refetch bookings list
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });

      // Optionally add the new booking to the cache
      queryClient.setQueryData(bookingKeys.detail(newBooking.id), newBooking);
    },
    ...options,
  });
}

// Hook for updating a booking
export function useUpdateBooking(
  options?: UseMutationOptions<
    Booking,
    Error,
    { id: string; data: UpdateBookingForm }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateBookingForm;
    }) => {
      const result = await updateBookingClient(id, data);
      if (result.error) {
        throw new Error(result.error.message || "Failed to update booking");
      }
      if (!result.data) {
        throw new Error("Failed to update booking");
      }
      return result.data;
    },
    onSuccess: (updatedBooking) => {
      // Update the booking in the cache
      queryClient.setQueryData(
        bookingKeys.detail(updatedBooking.id),
        updatedBooking
      );

      // Invalidate bookings list to refetch
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
    ...options,
  });
}

// Note: Delete booking functionality is not available in the backend API
// Bookings can only be cancelled, not deleted

// Hook for cancelling a booking
export function useCancelBooking(
  options?: UseMutationOptions<Booking, Error, { id: string; reason: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const result = await cancelBookingClient(id, reason);
      if (result.error) {
        throw new Error(result.error.message || "Failed to cancel booking");
      }
      if (!result.data) {
        throw new Error("Failed to cancel booking");
      }
      return result.data;
    },
    onSuccess: (updatedBooking) => {
      // Update the booking in the cache
      queryClient.setQueryData(
        bookingKeys.detail(updatedBooking.id),
        updatedBooking
      );

      // Invalidate bookings list to refetch
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
    ...options,
  });
}

// Hook for confirming a booking
export function useConfirmBooking(
  options?: UseMutationOptions<Booking, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await confirmBookingClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to confirm booking");
      }
      if (!result.data) {
        throw new Error("Failed to confirm booking");
      }
      return result.data;
    },
    onSuccess: (updatedBooking) => {
      // Update the booking in the cache
      queryClient.setQueryData(
        bookingKeys.detail(updatedBooking.id),
        updatedBooking
      );

      // Invalidate bookings list to refetch
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
    ...options,
  });
}

// Hook for updating booking status
export function useUpdateBookingStatus(
  options?: UseMutationOptions<Booking, Error, { id: string; status: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const result = await updateBookingStatusClient(id, status);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to update booking status"
        );
      }
      if (!result.data) {
        throw new Error("Failed to update booking status");
      }
      return result.data;
    },
    onSuccess: (updatedBooking) => {
      // Update the booking in the cache
      queryClient.setQueryData(
        bookingKeys.detail(updatedBooking.id),
        updatedBooking
      );

      // Invalidate bookings list to refetch
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
    ...options,
  });
}

// Hook for updating payment status
export function useUpdatePaymentStatus(
  options?: UseMutationOptions<
    Booking,
    Error,
    { id: string; paymentStatus: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      paymentStatus,
    }: {
      id: string;
      paymentStatus: string;
    }) => {
      const result = await updatePaymentStatusClient(id, paymentStatus);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to update payment status"
        );
      }
      if (!result.data) {
        throw new Error("Failed to update payment status");
      }
      return result.data;
    },
    onSuccess: (updatedBooking) => {
      // Update the booking in the cache
      queryClient.setQueryData(
        bookingKeys.detail(updatedBooking.id),
        updatedBooking
      );

      // Invalidate bookings list to refetch
      queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    },
    ...options,
  });
}

// Utility hook for booking search and filters
export function useBookingFilters() {
  // This could be enhanced with local state management for filters
  // For now, it's a simple utility hook
  return {
    defaultFilters: {},
    defaultPagination: {
      page: 1,
      limit: 10,
      sortBy: "createdAt",
      sortOrder: "desc" as const,
    },
  };
}
