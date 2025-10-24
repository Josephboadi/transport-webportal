"use server";

import api from "@/lib/api";
import { ApiResponse, Booking, PaginationQuery } from "@/types/backend";

export async function getBookings(
  query?: PaginationQuery
): Promise<ApiResponse<Booking[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await api.get(`/bookings?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return {
      success: false,
      error: {
        code: "FETCH_BOOKINGS_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch bookings",
      },
    };
  }
}

export async function getBooking(id: string): Promise<ApiResponse<Booking>> {
  try {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching booking:", error);
    return {
      success: false,
      error: {
        code: "FETCH_BOOKING_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch booking",
      },
    };
  }
}

export async function createBooking(
  bookingData: Partial<Booking>
): Promise<ApiResponse<Booking>> {
  try {
    const response = await api.post("/bookings", bookingData);
    return response.data;
  } catch (error) {
    console.error("Error creating booking:", error);
    return {
      success: false,
      error: {
        code: "CREATE_BOOKING_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to create booking",
      },
    };
  }
}

export async function updateBooking(
  id: string,
  bookingData: Partial<Booking>
): Promise<ApiResponse<Booking>> {
  try {
    const response = await api.put(`/bookings/${id}`, bookingData);
    return response.data;
  } catch (error) {
    console.error("Error updating booking:", error);
    return {
      success: false,
      error: {
        code: "UPDATE_BOOKING_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to update booking",
      },
    };
  }
}

export async function cancelBooking(
  id: string,
  reason: string
): Promise<ApiResponse<Booking>> {
  try {
    const response = await api.patch(`/bookings/${id}/cancel`, { reason });
    return response.data;
  } catch (error) {
    console.error("Error cancelling booking:", error);
    return {
      success: false,
      error: {
        code: "CANCEL_BOOKING_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to cancel booking",
      },
    };
  }
}

export async function confirmBooking(
  id: string
): Promise<ApiResponse<Booking>> {
  try {
    const response = await api.patch(`/bookings/${id}/confirm`);
    return response.data;
  } catch (error) {
    console.error("Error confirming booking:", error);
    return {
      success: false,
      error: {
        code: "CONFIRM_BOOKING_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to confirm booking",
      },
    };
  }
}

export async function updateBookingStatus(
  id: string,
  status: string
): Promise<ApiResponse<Booking>> {
  try {
    const response = await api.patch(`/bookings/${id}/status`, { status });
    return response.data;
  } catch (error) {
    console.error("Error updating booking status:", error);
    return {
      success: false,
      error: {
        code: "UPDATE_BOOKING_STATUS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to update booking status",
      },
    };
  }
}

export async function updatePaymentStatus(
  id: string,
  paymentStatus: string
): Promise<ApiResponse<Booking>> {
  try {
    const response = await api.patch(`/bookings/${id}/payment-status`, {
      paymentStatus,
    });
    return response.data;
  } catch (error) {
    console.error("Error updating payment status:", error);
    return {
      success: false,
      error: {
        code: "UPDATE_PAYMENT_STATUS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to update payment status",
      },
    };
  }
}
