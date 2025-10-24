import React from "react";
import { z } from "zod";

// Search filter types
export interface SearchFilters {
  query?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  status?: string[];
  category?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

// Search result types
export interface SearchResult<T = unknown> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Search configuration
export interface SearchConfig {
  endpoint: string;
  schema: z.ZodSchema;
  defaultFilters: SearchFilters;
  searchableFields: string[];
  filterableFields: string[];
  sortableFields: string[];
}

// Advanced search service
export class SearchService {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  // Perform search with filters
  async search<T>(
    config: SearchConfig,
    filters: Partial<SearchFilters>
  ): Promise<SearchResult<T>> {
    const searchParams = new URLSearchParams();

    // Add query
    if (filters.query) {
      searchParams.append("q", filters.query);
    }

    // Add date range
    if (filters.dateRange) {
      searchParams.append("startDate", filters.dateRange.start);
      searchParams.append("endDate", filters.dateRange.end);
    }

    // Add status filters
    if (filters.status && filters.status.length > 0) {
      searchParams.append("status", filters.status.join(","));
    }

    // Add category
    if (filters.category) {
      searchParams.append("category", filters.category);
    }

    // Add sorting
    if (filters.sortBy && config.sortableFields.includes(filters.sortBy)) {
      searchParams.append("sortBy", filters.sortBy);
      searchParams.append("sortOrder", filters.sortOrder || "desc");
    }

    // Add pagination
    searchParams.append("page", (filters.page || 1).toString());
    searchParams.append("limit", (filters.limit || 10).toString());

    try {
      const response = await fetch(
        `${this.baseUrl}/${config.endpoint}?${searchParams}`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }

      const data = await response.json();

      // Validate response with schema
      const validatedData = config.schema.parse(data) as {
        items: T[];
        total: number;
        page: number;
        limit: number;
      };

      return {
        items: validatedData.items || [],
        total: validatedData.total || 0,
        page: validatedData.page || 1,
        limit: validatedData.limit || 10,
        totalPages: Math.ceil(
          (validatedData.total || 0) / (validatedData.limit || 10)
        ),
        hasNext:
          (validatedData.page || 1) <
          Math.ceil((validatedData.total || 0) / (validatedData.limit || 10)),
        hasPrev: (validatedData.page || 1) > 1,
      };
    } catch (error) {
      throw new Error(
        `Search failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // Get search suggestions
  async getSuggestions(
    config: SearchConfig,
    query: string,
    limit: number = 5
  ): Promise<string[]> {
    if (!query || query.length < 2) return [];

    try {
      const response = await fetch(
        `${this.baseUrl}/${config.endpoint}/suggestions?q=${encodeURIComponent(
          query
        )}&limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
        }
      );

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      return data.suggestions || [];
    } catch (error) {
      console.error("Get suggestions failed:", error);
      return [];
    }
  }

  // Get popular searches
  async getPopularSearches(
    config: SearchConfig,
    limit: number = 10
  ): Promise<string[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/${config.endpoint}/popular?limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
        }
      );

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      return data.searches || [];
    } catch (error) {
      console.error("Get popular searches failed:", error);
      return [];
    }
  }
}

// Search configurations for different entities
export const searchConfigs = {
  users: {
    endpoint: "users/search",
    schema: z.object({
      items: z.array(
        z.object({
          id: z.string(),
          firstName: z.string(),
          lastName: z.string(),
          email: z.string(),
          userType: z.string(),
          status: z.string(),
          createdAt: z.string(),
        })
      ),
      total: z.number(),
      page: z.number(),
      limit: z.number(),
    }),
    defaultFilters: {
      sortBy: "createdAt",
      sortOrder: "desc" as const,
      page: 1,
      limit: 10,
    },
    searchableFields: ["firstName", "lastName", "email"],
    filterableFields: ["userType", "status", "createdAt"],
    sortableFields: ["firstName", "lastName", "email", "createdAt", "userType"],
  },

  routes: {
    endpoint: "routes/search",
    schema: z.object({
      items: z.array(
        z.object({
          id: z.string(),
          routeName: z.string(),
          routeCode: z.string(),
          basePrice: z.number(),
          isActive: z.boolean(),
          createdAt: z.string(),
        })
      ),
      total: z.number(),
      page: z.number(),
      limit: z.number(),
    }),
    defaultFilters: {
      sortBy: "createdAt",
      sortOrder: "desc" as const,
      page: 1,
      limit: 10,
    },
    searchableFields: ["routeName", "routeCode"],
    filterableFields: ["isActive", "basePrice", "createdAt"],
    sortableFields: ["routeName", "routeCode", "basePrice", "createdAt"],
  },

  trips: {
    endpoint: "trips/search",
    schema: z.object({
      items: z.array(
        z.object({
          id: z.string(),
          routeId: z.string(),
          driverId: z.string(),
          scheduledDate: z.string(),
          status: z.string(),
          availableSeats: z.number(),
        })
      ),
      total: z.number(),
      page: z.number(),
      limit: z.number(),
    }),
    defaultFilters: {
      sortBy: "scheduledDate",
      sortOrder: "asc" as const,
      page: 1,
      limit: 10,
    },
    searchableFields: ["routeId", "driverId"],
    filterableFields: ["status", "scheduledDate", "availableSeats"],
    sortableFields: ["scheduledDate", "status", "availableSeats"],
  },

  bookings: {
    endpoint: "bookings/search",
    schema: z.object({
      items: z.array(
        z.object({
          id: z.string(),
          userId: z.string(),
          tripId: z.string(),
          status: z.string(),
          price: z.number(),
          createdAt: z.string(),
        })
      ),
      total: z.number(),
      page: z.number(),
      limit: z.number(),
    }),
    defaultFilters: {
      sortBy: "createdAt",
      sortOrder: "desc" as const,
      page: 1,
      limit: 10,
    },
    searchableFields: ["userId", "tripId"],
    filterableFields: ["status", "price", "createdAt"],
    sortableFields: ["createdAt", "price", "status"],
  },

  payments: {
    endpoint: "payments/search",
    schema: z.object({
      items: z.array(
        z.object({
          id: z.string(),
          bookingId: z.string(),
          amount: z.number(),
          status: z.string(),
          paymentMethod: z.string(),
          createdAt: z.string(),
        })
      ),
      total: z.number(),
      page: z.number(),
      limit: z.number(),
    }),
    defaultFilters: {
      sortBy: "createdAt",
      sortOrder: "desc" as const,
      page: 1,
      limit: 10,
    },
    searchableFields: ["bookingId"],
    filterableFields: ["status", "paymentMethod", "amount", "createdAt"],
    sortableFields: ["createdAt", "amount", "status"],
  },
};

// Search utilities
export const searchUtils = {
  // Debounce search input
  debounce: <TArgs extends unknown[], TReturn>(
    func: (...args: TArgs) => TReturn,
    wait: number
  ): ((...args: TArgs) => void) => {
    let timeout: NodeJS.Timeout;
    return (...args: TArgs) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  },

  // Highlight search terms in text
  highlightText: (text: string, query: string): string => {
    if (!query) return text;

    const regex = new RegExp(`(${query})`, "gi");
    return text.replace(regex, "<mark>$1</mark>");
  },

  // Extract search terms from query
  extractTerms: (query: string): string[] => {
    return query
      .split(/\s+/)
      .filter((term) => term.length > 1)
      .map((term) => term.toLowerCase());
  },

  // Calculate relevance score
  calculateRelevance: (
    item: Record<string, unknown>,
    query: string,
    searchableFields: string[]
  ): number => {
    const terms = searchUtils.extractTerms(query);
    let score = 0;

    terms.forEach((term) => {
      searchableFields.forEach((field) => {
        const value =
          typeof item[field] === "string"
            ? (item[field] as string).toLowerCase()
            : "";
        if (value.includes(term)) {
          score += value === term ? 10 : 5;
        }
      });
    });

    return score;
  },

  // Sort results by relevance
  sortByRelevance: <T extends Record<string, unknown>>(
    items: T[],
    query: string,
    searchableFields: string[]
  ): T[] => {
    if (!query) return items;

    return items
      .map((item) => ({
        item,
        score: searchUtils.calculateRelevance(item, query, searchableFields),
      }))
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item);
  },

  // Filter results by date range
  filterByDateRange: <T extends Record<string, unknown>>(
    items: T[],
    dateField: string,
    dateRange: { start: string; end: string }
  ): T[] => {
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);

    return items.filter((item) => {
      const itemDate = new Date(item[dateField] as string);
      return itemDate >= startDate && itemDate <= endDate;
    });
  },

  // Filter results by status
  filterByStatus: <T extends Record<string, unknown>>(
    items: T[],
    statusField: string,
    statuses: string[]
  ): T[] => {
    if (statuses.length === 0) return items;

    return items.filter((item) =>
      statuses.includes(item[statusField] as string)
    );
  },
};

// React hook for search functionality
export function useSearch<T>(
  config: SearchConfig,
  initialFilters: Partial<SearchFilters> = {}
) {
  const [results, setResults] = React.useState<SearchResult<T>>({
    items: [],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  });

  const [filters, setFilters] = React.useState<SearchFilters>({
    ...config.defaultFilters,
    ...initialFilters,
  });

  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [suggestions, setSuggestions] = React.useState<string[]>([]);

  const searchService = new SearchService(
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
    process.env.NEXT_PUBLIC_API_KEY || ""
  );

  // Perform search
  const search = React.useCallback(
    async (newFilters?: Partial<SearchFilters>) => {
      const searchFilters = newFilters
        ? { ...filters, ...newFilters }
        : filters;
      setFilters(searchFilters);
      setIsLoading(true);
      setError(null);

      try {
        const result = await searchService.search<T>(config, searchFilters);
        setResults(result);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Search failed";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [filters, config, searchService]
  );

  // Get suggestions
  const getSuggestions = React.useCallback(
    async (query: string) => {
      try {
        const suggestionsList = await searchService.getSuggestions(
          config,
          query
        );
        setSuggestions(suggestionsList);
      } catch (err) {
        console.error("Get suggestions failed:", err);
        setSuggestions([]);
      }
    },
    [config, searchService]
  );

  // Debounced search
  const debouncedSearch = React.useMemo(
    () => searchUtils.debounce(search, 300),
    [search]
  );

  // Reset filters
  const resetFilters = React.useCallback(() => {
    setFilters(config.defaultFilters);
    search(config.defaultFilters);
  }, [config.defaultFilters, search]);

  // Update filter
  const updateFilter = React.useCallback(
    (key: keyof SearchFilters, value: unknown) => {
      const newFilters = { ...filters, [key]: value };
      setFilters(newFilters);
      debouncedSearch(newFilters);
    },
    [filters, debouncedSearch]
  );

  return {
    results,
    filters,
    isLoading,
    error,
    suggestions,
    search,
    getSuggestions,
    resetFilters,
    updateFilter,
    clearError: () => setError(null),
  };
}

// Create search service instance
export function createSearchService(): SearchService {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  const apiKey = process.env.NEXT_PUBLIC_API_KEY || "";

  return new SearchService(baseUrl, apiKey);
}
