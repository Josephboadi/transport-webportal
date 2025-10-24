import {
  getPaymentClient,
  getPaymentHistoryClient,
  getPaymentsClient,
  getPaymentStatsClient,
  refundPaymentClient,
} from "@/lib/payments-api";
import {
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
  UseQueryOptions,
} from "@tanstack/react-query";

// Payment type based on the API response
interface PaymentRecord {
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

// Payment stats type
interface PaymentStats {
  totalRevenue: number;
  totalPayments: number;
  successfulPayments: number;
  failedPayments: number;
  refundedPayments: number;
  averageAmount: number;
}

interface PaginationMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

interface FetchPaymentsParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  filters?: Record<string, unknown>;
}

// Query keys
export const paymentKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentKeys.all, "list"] as const,
  list: (params: FetchPaymentsParams) =>
    [...paymentKeys.lists(), params] as const,
  details: () => [...paymentKeys.all, "detail"] as const,
  detail: (id: string) => [...paymentKeys.details(), id] as const,
  stats: () => [...paymentKeys.all, "stats"] as const,
  history: (bookingId: string) =>
    [...paymentKeys.all, "history", bookingId] as const,
};

// Hook for fetching payments with pagination, search, and filters
export function usePayments(
  params: FetchPaymentsParams = {},
  options?: Omit<
    UseQueryOptions<
      { data: PaymentRecord[]; meta?: PaginationMeta },
      Error,
      { data: PaymentRecord[]; meta?: PaginationMeta }
    >,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: async () => {
      const result = await getPaymentsClient(params);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch payments");
      }
      return { data: result.data || [], meta: result.meta };
    },
    ...options,
  });
}

// Hook for fetching a single payment
export function usePayment(
  id: string,
  options?: Omit<
    UseQueryOptions<PaymentRecord, Error, PaymentRecord>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn: async () => {
      const result = await getPaymentClient(id);
      if (result.error) {
        throw new Error(result.error.message || "Failed to fetch payment");
      }
      if (!result.data) {
        throw new Error("Payment not found");
      }
      return result.data;
    },
    enabled: !!id,
    ...options,
  });
}

// Hook for fetching payment stats
export function usePaymentStats(
  options?: Omit<
    UseQueryOptions<PaymentStats, Error, PaymentStats>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: paymentKeys.stats(),
    queryFn: async () => {
      const result = await getPaymentStatsClient();
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to fetch payment stats"
        );
      }
      if (!result.data) {
        throw new Error("No payment stats data available");
      }
      return result.data;
    },
    ...options,
  });
}

// Hook for fetching payment history for a booking
export function usePaymentHistory(
  bookingId: string,
  options?: Omit<
    UseQueryOptions<PaymentRecord[], Error, PaymentRecord[]>,
    "queryKey" | "queryFn"
  >
) {
  return useQuery({
    queryKey: paymentKeys.history(bookingId),
    queryFn: async () => {
      const result = await getPaymentHistoryClient(bookingId);
      if (result.error) {
        throw new Error(
          result.error.message || "Failed to fetch payment history"
        );
      }
      return result.data || [];
    },
    enabled: !!bookingId,
    ...options,
  });
}

// Hook for refunding a payment
export function useRefundPayment(
  options?: UseMutationOptions<
    PaymentRecord,
    Error,
    { id: string; amount: number; reason?: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      amount,
      reason,
    }: {
      id: string;
      amount: number;
      reason?: string;
    }) => {
      const result = await refundPaymentClient(id, amount, reason);
      if (result.error) {
        throw new Error(result.error.message || "Failed to refund payment");
      }
      if (!result.data) {
        throw new Error("Failed to refund payment");
      }
      return result.data;
    },
    onSuccess: (refundedPayment) => {
      // Update the payment in the cache
      queryClient.setQueryData(
        paymentKeys.detail(refundedPayment.id),
        refundedPayment
      );

      // Invalidate payments list to refetch
      queryClient.invalidateQueries({ queryKey: paymentKeys.lists() });

      // Invalidate payment stats
      queryClient.invalidateQueries({ queryKey: paymentKeys.stats() });
    },
    ...options,
  });
}

// Utility hook for payment search and filters
export function usePaymentFilters() {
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
