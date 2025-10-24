import React from "react";
// Export types
export type ExportFormat = "csv" | "pdf" | "excel" | "json";

export interface ExportOptions {
  format: ExportFormat;
  filename?: string;
  headers?: string[];
  filters?: Record<string, unknown>;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  limit?: number;
  includeHeaders?: boolean;
  dateFormat?: string;
}

export interface ExportColumn {
  key: string;
  label: string;
  formatter?: (value: unknown) => string;
  width?: number;
}

export interface ExportData {
  columns: ExportColumn[];
  data: Record<string, unknown>[];
  metadata?: {
    title?: string;
    description?: string;
    generatedAt?: string;
    totalRecords?: number;
    filters?: Record<string, unknown>;
  };
}

// Export service
export class ExportService {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  // Export data from API
  async exportFromApi(endpoint: string, options: ExportOptions): Promise<Blob> {
    const params = new URLSearchParams();

    // Add format
    params.append("format", options.format);

    // Add filters
    if (options.filters) {
      Object.entries(options.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, String(value));
        }
      });
    }

    // Add sorting
    if (options.sortBy) {
      params.append("sortBy", options.sortBy);
      params.append("sortOrder", options.sortOrder || "desc");
    }

    // Add limit
    if (options.limit) {
      params.append("limit", options.limit.toString());
    }

    // Add headers option
    if (options.includeHeaders !== undefined) {
      params.append("includeHeaders", options.includeHeaders.toString());
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/${endpoint}/export?${params}`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Export failed: ${response.statusText}`);
      }

      return await response.blob();
    } catch (error) {
      throw new Error(
        `Export failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // Export data locally
  exportData(data: ExportData, options: ExportOptions): Blob {
    switch (options.format) {
      case "csv":
        return this.exportToCsv(data, options);
      case "pdf":
        return this.exportToPdf(data, options);
      case "excel":
        return this.exportToExcel(data, options);
      case "json":
        return this.exportToJson(data, options);
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  // Export to CSV
  private exportToCsv(data: ExportData, options: ExportOptions): Blob {
    const rows: string[] = [];

    // Add headers
    if (options.includeHeaders !== false) {
      const headers = data.columns.map((col) => col.label);
      rows.push(headers.join(","));
    }

    // Add data rows
    data.data.forEach((row) => {
      const values = data.columns.map((col) => {
        const value = row[col.key];
        const formattedValue = col.formatter
          ? col.formatter(value)
          : String(value || "");
        // Escape commas and quotes
        return `"${formattedValue.replace(/"/g, '""')}"`;
      });
      rows.push(values.join(","));
    });

    const csvContent = rows.join("\n");
    return new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  }

  // Export to PDF (simplified version)
  private exportToPdf(data: ExportData, options: ExportOptions): Blob {
    // This is a simplified PDF export
    // In a real implementation, you would use a library like jsPDF
    let pdfContent = "";

    // Add title
    if (data.metadata?.title) {
      pdfContent += `${data.metadata.title}\n\n`;
    }

    // Add metadata
    if (data.metadata?.description) {
      pdfContent += `${data.metadata.description}\n\n`;
    }

    // Add headers
    if (options.includeHeaders !== false) {
      const headers = data.columns.map((col) => col.label).join("\t");
      pdfContent += `${headers}\n`;
    }

    // Add data rows
    data.data.forEach((row) => {
      const values = data.columns.map((col) => {
        const value = row[col.key];
        return col.formatter ? col.formatter(value) : String(value || "");
      });
      pdfContent += `${values.join("\t")}\n`;
    });

    return new Blob([pdfContent], { type: "text/plain;charset=utf-8;" });
  }

  // Export to Excel (simplified version)
  private exportToExcel(data: ExportData, options: ExportOptions): Blob {
    // This is a simplified Excel export using HTML table
    // In a real implementation, you would use a library like SheetJS
    let excelContent = "<table>";

    // Add headers
    if (options.includeHeaders !== false) {
      excelContent += "<tr>";
      data.columns.forEach((col) => {
        excelContent += `<th>${col.label}</th>`;
      });
      excelContent += "</tr>";
    }

    // Add data rows
    data.data.forEach((row) => {
      excelContent += "<tr>";
      data.columns.forEach((col) => {
        const value = row[col.key];
        const formattedValue = col.formatter
          ? col.formatter(value)
          : String(value || "");
        excelContent += `<td>${formattedValue}</td>`;
      });
      excelContent += "</tr>";
    });

    excelContent += "</table>";

    return new Blob([excelContent], {
      type: "application/vnd.ms-excel;charset=utf-8;",
    });
  }

  // Export to JSON
  private exportToJson(data: ExportData, options: ExportOptions): Blob {
    const exportData = {
      metadata: data.metadata,
      columns: data.columns.map((col) => ({
        key: col.key,
        label: col.label,
      })),
      data: data.data,
    };

    const jsonContent = JSON.stringify(exportData, null, 2);
    return new Blob([jsonContent], { type: "application/json;charset=utf-8;" });
  }

  // Download file
  downloadFile(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Generate filename
  generateFilename(format: ExportFormat, prefix?: string): string {
    const timestamp = new Date().toISOString().split("T")[0];
    const baseName = prefix || "export";
    return `${baseName}_${timestamp}.${format}`;
  }
}

// Export configurations for different entities
export const exportConfigs = {
  users: {
    columns: [
      { key: "id", label: "ID" },
      { key: "firstName", label: "First Name" },
      { key: "lastName", label: "Last Name" },
      { key: "email", label: "Email" },
      { key: "userType", label: "User Type" },
      { key: "status", label: "Status" },
      {
        key: "createdAt",
        label: "Created At",
        formatter: (value: unknown) =>
          new Date(value as string).toLocaleDateString(),
      },
    ],
    endpoint: "users",
  },

  routes: {
    columns: [
      { key: "id", label: "ID" },
      { key: "routeName", label: "Route Name" },
      { key: "routeCode", label: "Route Code" },
      {
        key: "basePrice",
        label: "Base Price",
        formatter: (value: unknown) => `$${Number(value).toFixed(2)}`,
      },
      {
        key: "isActive",
        label: "Active",
        formatter: (value: unknown) => (value ? "Yes" : "No"),
      },
      {
        key: "createdAt",
        label: "Created At",
        formatter: (value: unknown) =>
          new Date(value as string).toLocaleDateString(),
      },
    ],
    endpoint: "routes",
  },

  trips: {
    columns: [
      { key: "id", label: "ID" },
      { key: "routeId", label: "Route ID" },
      { key: "driverId", label: "Driver ID" },
      {
        key: "scheduledDate",
        label: "Scheduled Date",
        formatter: (value: unknown) =>
          new Date(value as string).toLocaleDateString(),
      },
      { key: "status", label: "Status" },
      { key: "availableSeats", label: "Available Seats" },
    ],
    endpoint: "trips",
  },

  bookings: {
    columns: [
      { key: "id", label: "ID" },
      { key: "userId", label: "User ID" },
      { key: "tripId", label: "Trip ID" },
      { key: "status", label: "Status" },
      {
        key: "price",
        label: "Price",
        formatter: (value: unknown) => `$${Number(value).toFixed(2)}`,
      },
      {
        key: "createdAt",
        label: "Created At",
        formatter: (value: unknown) =>
          new Date(value as string).toLocaleDateString(),
      },
    ],
    endpoint: "bookings",
  },

  payments: {
    columns: [
      { key: "id", label: "ID" },
      { key: "bookingId", label: "Booking ID" },
      {
        key: "amount",
        label: "Amount",
        formatter: (value: unknown) => `$${Number(value).toFixed(2)}`,
      },
      { key: "status", label: "Status" },
      { key: "paymentMethod", label: "Payment Method" },
      {
        key: "createdAt",
        label: "Created At",
        formatter: (value: unknown) =>
          new Date(value as string).toLocaleDateString(),
      },
    ],
    endpoint: "payments",
  },
};

// Export utilities
export const exportUtils = {
  // Format date for export
  formatDate: (date: string | Date, format: string = "YYYY-MM-DD"): string => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return format
      .replace("YYYY", String(year))
      .replace("MM", month)
      .replace("DD", day);
  },

  // Format currency for export
  formatCurrency: (amount: number, currency: string = "USD"): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  },

  // Format boolean for export
  formatBoolean: (value: boolean): string => {
    return value ? "Yes" : "No";
  },

  // Format status for export
  formatStatus: (status: string): string => {
    return status
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  },

  // Validate export options
  validateOptions: (options: ExportOptions): string[] => {
    const errors: string[] = [];

    if (!options.format) {
      errors.push("Format is required");
    }

    if (!["csv", "pdf", "excel", "json"].includes(options.format)) {
      errors.push("Invalid format. Must be csv, pdf, excel, or json");
    }

    if (options.limit && options.limit < 1) {
      errors.push("Limit must be greater than 0");
    }

    return errors;
  },

  // Get file extension for format
  getFileExtension: (format: ExportFormat): string => {
    switch (format) {
      case "csv":
        return ".csv";
      case "pdf":
        return ".pdf";
      case "excel":
        return ".xlsx";
      case "json":
        return ".json";
      default:
        return ".txt";
    }
  },

  // Get MIME type for format
  getMimeType: (format: ExportFormat): string => {
    switch (format) {
      case "csv":
        return "text/csv";
      case "pdf":
        return "application/pdf";
      case "excel":
        return "application/vnd.ms-excel";
      case "json":
        return "application/json";
      default:
        return "text/plain";
    }
  },
};

// React hook for export functionality
export function useExport() {
  const [isExporting, setIsExporting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const exportService = new ExportService(
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001",
    process.env.NEXT_PUBLIC_API_KEY || ""
  );

  // Export from API
  const exportFromApi = React.useCallback(
    async (endpoint: string, options: ExportOptions): Promise<void> => {
      setIsExporting(true);
      setError(null);

      try {
        // Validate options
        const errors = exportUtils.validateOptions(options);
        if (errors.length > 0) {
          throw new Error(errors.join(", "));
        }

        // Generate filename if not provided
        const filename =
          options.filename ||
          exportService.generateFilename(options.format, endpoint);

        // Export data
        const blob = await exportService.exportFromApi(endpoint, options);

        // Download file
        exportService.downloadFile(blob, filename);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Export failed";
        setError(errorMessage);
        throw err;
      } finally {
        setIsExporting(false);
      }
    },
    [exportService]
  );

  // Export local data
  const exportData = React.useCallback(
    async (data: ExportData, options: ExportOptions): Promise<void> => {
      setIsExporting(true);
      setError(null);

      try {
        // Validate options
        const errors = exportUtils.validateOptions(options);
        if (errors.length > 0) {
          throw new Error(errors.join(", "));
        }

        // Generate filename if not provided
        const filename =
          options.filename || exportService.generateFilename(options.format);

        // Export data
        const blob = exportService.exportData(data, options);

        // Download file
        exportService.downloadFile(blob, filename);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Export failed";
        setError(errorMessage);
        throw err;
      } finally {
        setIsExporting(false);
      }
    },
    [exportService]
  );

  return {
    exportFromApi,
    exportData,
    isExporting,
    error,
    clearError: () => setError(null),
  };
}

// Create export service instance
export function createExportService(): ExportService {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
  const apiKey = process.env.NEXT_PUBLIC_API_KEY || "";

  return new ExportService(baseUrl, apiKey);
}
