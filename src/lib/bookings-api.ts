import { ApiResponse, Booking, PaginationQuery } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

export async function getBookingsClient(
  query?: PaginationQuery
): Promise<ApiResponse<Booking[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await axios.get<ApiResponse<Booking[]>>(
      `${API_GATEWAY_URL}/bookings?${params.toString()}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching bookings:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function getBookingClient(
  id: string
): Promise<ApiResponse<Booking>> {
  try {
    const response = await axios.get<ApiResponse<Booking>>(
      `${API_GATEWAY_URL}/bookings/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching booking:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function createBookingClient(
  bookingData: Partial<Booking>
): Promise<ApiResponse<Booking>> {
  try {
    const response = await axios.post<ApiResponse<Booking>>(
      `${API_GATEWAY_URL}/bookings`,
      bookingData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error creating booking:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function updateBookingClient(
  id: string,
  bookingData: Partial<Booking>
): Promise<ApiResponse<Booking>> {
  try {
    const response = await axios.put<ApiResponse<Booking>>(
      `${API_GATEWAY_URL}/bookings/${id}`,
      bookingData,
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating booking:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function cancelBookingClient(
  id: string,
  reason: string
): Promise<ApiResponse<Booking>> {
  try {
    const response = await axios.patch<ApiResponse<Booking>>(
      `${API_GATEWAY_URL}/bookings/${id}/cancel`,
      { reason },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error cancelling booking:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function confirmBookingClient(
  id: string
): Promise<ApiResponse<Booking>> {
  try {
    const response = await axios.patch<ApiResponse<Booking>>(
      `${API_GATEWAY_URL}/bookings/${id}/confirm`,
      {},
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error confirming booking:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function updateBookingStatusClient(
  id: string,
  status: string
): Promise<ApiResponse<Booking>> {
  try {
    const response = await axios.patch<ApiResponse<Booking>>(
      `${API_GATEWAY_URL}/bookings/${id}/status`,
      { status },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating booking status:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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

export async function updatePaymentStatusClient(
  id: string,
  paymentStatus: string
): Promise<ApiResponse<Booking>> {
  try {
    const response = await axios.patch<ApiResponse<Booking>>(
      `${API_GATEWAY_URL}/bookings/${id}/payment-status`,
      {
        paymentStatus,
      },
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error updating payment status:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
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
