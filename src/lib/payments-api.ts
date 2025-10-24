import { ApiResponse, PaginationQuery } from "@/types/backend";
import axios from "axios";

const API_GATEWAY_URL =
  process.env.NEXT_PUBLIC_API_GATEWAY_URL || "http://localhost:4000/api/v1";

export interface PaymentRecord {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  status: string;
  transactionReference: string;
  paymentProvider: string;
  createdAt: Date;
  updatedAt?: Date;
}

export async function getPaymentsClient(
  query?: PaginationQuery
): Promise<ApiResponse<PaymentRecord[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await axios.get<ApiResponse<PaymentRecord[]>>(
      `${API_GATEWAY_URL}/payments?${params.toString()}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payments:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_PAYMENTS_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch payments",
      },
    };
  }
}

export async function getPaymentClient(
  id: string
): Promise<ApiResponse<PaymentRecord>> {
  try {
    const response = await axios.get<ApiResponse<PaymentRecord>>(
      `${API_GATEWAY_URL}/payments/${id}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payment:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_PAYMENT_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to fetch payment",
      },
    };
  }
}

export async function refundPaymentClient(
  id: string,
  amount: number,
  reason?: string
): Promise<ApiResponse<PaymentRecord>> {
  try {
    const response = await axios.post<ApiResponse<PaymentRecord>>(
      `${API_GATEWAY_URL}/payments/${id}/refund`,
      {
        amount,
        reason: reason || "Customer requested refund",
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
    console.error("Error refunding payment:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "REFUND_PAYMENT_ERROR",
        message:
          error instanceof Error ? error.message : "Failed to refund payment",
      },
    };
  }
}

export async function getPaymentStatsClient(): Promise<
  ApiResponse<{
    totalRevenue: number;
    totalPayments: number;
    successfulPayments: number;
    failedPayments: number;
    refundedPayments: number;
    averageAmount: number;
  }>
> {
  try {
    const response = await axios.get<
      ApiResponse<{
        totalRevenue: number;
        totalPayments: number;
        successfulPayments: number;
        failedPayments: number;
        refundedPayments: number;
        averageAmount: number;
      }>
    >(`${API_GATEWAY_URL}/payments/stats`, {
      withCredentials: true,
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching payment stats:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_PAYMENT_STATS_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch payment stats",
      },
    };
  }
}

export async function getPaymentHistoryClient(
  bookingId: string
): Promise<ApiResponse<PaymentRecord[]>> {
  try {
    const response = await axios.get<ApiResponse<PaymentRecord[]>>(
      `${API_GATEWAY_URL}/payments/booking/${bookingId}`,
      {
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching payment history:", error);
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      return { success: false, error: error.response.data.error };
    }
    return {
      success: false,
      error: {
        code: "FETCH_PAYMENT_HISTORY_ERROR",
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch payment history",
      },
    };
  }
}
