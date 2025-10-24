"use server";

import api from "@/lib/api";
import { ApiResponse, PaginationQuery } from "@/types/backend";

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

export async function getPayments(
  query?: PaginationQuery
): Promise<ApiResponse<PaymentRecord[]>> {
  try {
    const params = new URLSearchParams();
    if (query?.page) params.append("page", query.page.toString());
    if (query?.limit) params.append("limit", query.limit.toString());
    if (query?.sortBy) params.append("sortBy", query.sortBy);
    if (query?.sortOrder) params.append("sortOrder", query.sortOrder);

    const response = await api.get(`/payments?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching payments:", error);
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

export async function getPayment(
  id: string
): Promise<ApiResponse<PaymentRecord>> {
  try {
    const response = await api.get(`/payments/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching payment:", error);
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

export async function refundPayment(
  id: string,
  amount: number,
  reason?: string
): Promise<ApiResponse<PaymentRecord>> {
  try {
    const response = await api.post(`/payments/${id}/refund`, {
      amount,
      reason: reason || "Customer requested refund",
    });
    return response.data;
  } catch (error) {
    console.error("Error refunding payment:", error);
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

export async function getPaymentStats(): Promise<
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
    const response = await api.get("/payments/stats");
    return response.data;
  } catch (error) {
    console.error("Error fetching payment stats:", error);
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

export async function getPaymentHistory(
  bookingId: string
): Promise<ApiResponse<PaymentRecord[]>> {
  try {
    const response = await api.get(`/payments/booking/${bookingId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching payment history:", error);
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
