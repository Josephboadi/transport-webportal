import React, { useState } from "react";

// Data import types and interfaces
export interface ImportFieldMapping {
  sourceField: string;
  targetField: string;
  transform?: string; // JavaScript expression for transformation
  required: boolean;
  defaultValue?: string;
}

export interface ImportValidationRule {
  field: string;
  type:
    | "required"
    | "email"
    | "phone"
    | "number"
    | "date"
    | "custom"
    | "unique";
  pattern?: string;
  customValidator?: string; // JavaScript expression
  errorMessage: string;
}

export interface ImportTemplate {
  id: string;
  name: string;
  description: string;
  entityType:
    | "users"
    | "drivers"
    | "vehicles"
    | "routes"
    | "trips"
    | "bookings";
  fileFormat: "csv" | "excel" | "json";
  fieldMappings: ImportFieldMapping[];
  validationRules: ImportValidationRule[];
  sampleData?: Record<string, unknown>[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ImportJob {
  id: string;
  templateId: string;
  fileName: string;
  fileSize: number;
  totalRows: number;
  processedRows: number;
  failedRows: number;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED";
  progress: number;
  startTime: Date;
  endTime?: Date;
  errors: Array<{
    row: number;
    field: string;
    message: string;
    value: unknown;
  }>;
  warnings: string[];
  result?: {
    imported: number;
    updated: number;
    skipped: number;
  };
  createdBy: string;
}

export interface ImportOptions {
  skipDuplicates?: boolean;
  updateExisting?: boolean;
  batchSize?: number;
}

export interface ImportPreview {
  totalRows: number;
  sampleRows: Record<string, unknown>[];
  detectedFields: string[];
  suggestedMappings: ImportFieldMapping[];
  validationErrors: string[];
}

// Default import templates
export const DEFAULT_IMPORT_TEMPLATES: Omit<
  ImportTemplate,
  "id" | "createdAt" | "updatedAt"
>[] = [
  {
    name: "Users Import",
    description: "Import user accounts from CSV or Excel files",
    entityType: "users",
    fileFormat: "csv",
    fieldMappings: [
      { sourceField: "First Name", targetField: "firstName", required: true },
      { sourceField: "Last Name", targetField: "lastName", required: true },
      { sourceField: "Email", targetField: "email", required: true },
      { sourceField: "Phone", targetField: "phoneNumber", required: false },
      {
        sourceField: "Date of Birth",
        targetField: "dateOfBirth",
        required: false,
        transform: "new Date(value).toISOString()",
      },
      { sourceField: "Address", targetField: "address", required: false },
      { sourceField: "City", targetField: "city", required: false },
      { sourceField: "Country", targetField: "country", required: false },
    ],
    validationRules: [
      {
        field: "firstName",
        type: "required",
        errorMessage: "First name is required",
      },
      {
        field: "lastName",
        type: "required",
        errorMessage: "Last name is required",
      },
      {
        field: "email",
        type: "email",
        errorMessage: "Valid email is required",
      },
      { field: "email", type: "unique", errorMessage: "Email must be unique" },
      {
        field: "phoneNumber",
        type: "phone",
        errorMessage: "Valid phone number is required",
      },
    ],
    sampleData: [
      {
        "First Name": "John",
        "Last Name": "Doe",
        Email: "john.doe@example.com",
        Phone: "+1234567890",
      },
      {
        "First Name": "Jane",
        "Last Name": "Smith",
        Email: "jane.smith@example.com",
        Phone: "+0987654321",
      },
    ],
    isActive: true,
  },
  {
    name: "Drivers Import",
    description: "Import driver information and licenses",
    entityType: "drivers",
    fileFormat: "csv",
    fieldMappings: [
      { sourceField: "First Name", targetField: "firstName", required: true },
      { sourceField: "Last Name", targetField: "lastName", required: true },
      { sourceField: "Email", targetField: "email", required: true },
      { sourceField: "Phone", targetField: "phoneNumber", required: true },
      {
        sourceField: "License Number",
        targetField: "licenseNumber",
        required: true,
      },
      {
        sourceField: "License Type",
        targetField: "licenseType",
        required: true,
      },
      {
        sourceField: "License Expiry",
        targetField: "licenseExpiry",
        required: true,
        transform: "new Date(value).toISOString()",
      },
      {
        sourceField: "Experience Years",
        targetField: "experienceYears",
        required: false,
        transform: "parseInt(value)",
      },
    ],
    validationRules: [
      {
        field: "firstName",
        type: "required",
        errorMessage: "First name is required",
      },
      {
        field: "lastName",
        type: "required",
        errorMessage: "Last name is required",
      },
      {
        field: "email",
        type: "email",
        errorMessage: "Valid email is required",
      },
      {
        field: "licenseNumber",
        type: "unique",
        errorMessage: "License number must be unique",
      },
      {
        field: "licenseExpiry",
        type: "date",
        errorMessage: "Valid expiry date is required",
      },
    ],
    sampleData: [
      {
        "First Name": "Mike",
        "Last Name": "Johnson",
        Email: "mike.j@example.com",
        Phone: "+1122334455",
        "License Number": "DL123456",
        "License Type": "Commercial",
        "License Expiry": "2024-12-31",
      },
    ],
    isActive: true,
  },
  {
    name: "Vehicles Import",
    description: "Import vehicle fleet information",
    entityType: "vehicles",
    fileFormat: "csv",
    fieldMappings: [
      { sourceField: "Make", targetField: "make", required: true },
      { sourceField: "Model", targetField: "model", required: true },
      {
        sourceField: "Year",
        targetField: "year",
        required: true,
        transform: "parseInt(value)",
      },
      {
        sourceField: "License Plate",
        targetField: "licensePlate",
        required: true,
      },
      { sourceField: "Vehicle Type", targetField: "type", required: true },
      {
        sourceField: "Capacity",
        targetField: "capacity",
        required: true,
        transform: "parseInt(value)",
      },
      { sourceField: "Fuel Type", targetField: "fuelType", required: false },
      {
        sourceField: "Registration Date",
        targetField: "registrationDate",
        required: false,
        transform: "new Date(value).toISOString()",
      },
    ],
    validationRules: [
      {
        field: "make",
        type: "required",
        errorMessage: "Vehicle make is required",
      },
      {
        field: "model",
        type: "required",
        errorMessage: "Vehicle model is required",
      },
      {
        field: "licensePlate",
        type: "unique",
        errorMessage: "License plate must be unique",
      },
      { field: "year", type: "number", errorMessage: "Valid year is required" },
      {
        field: "capacity",
        type: "number",
        errorMessage: "Valid capacity is required",
      },
    ],
    sampleData: [
      {
        Make: "Toyota",
        Model: "Camry",
        Year: "2022",
        "License Plate": "ABC123",
        "Vehicle Type": "Sedan",
        Capacity: "4",
      },
    ],
    isActive: true,
  },
];

// Data import service
export class DataImportService {
  private templates: Map<string, ImportTemplate> = new Map();
  private jobs: Map<string, ImportJob> = new Map();
  private eventListeners: Map<string, ((job: ImportJob) => void)[]> = new Map();

  constructor() {
    this.initializeDefaultTemplates();
  }

  private initializeDefaultTemplates() {
    DEFAULT_IMPORT_TEMPLATES.forEach((template, index) => {
      const fullTemplate: ImportTemplate = {
        ...template,
        id: `template_${index + 1}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.templates.set(fullTemplate.id, fullTemplate);
    });
  }

  // Template management
  async createTemplate(
    template: Omit<ImportTemplate, "id" | "createdAt" | "updatedAt">
  ): Promise<ImportTemplate> {
    const newTemplate: ImportTemplate = {
      ...template,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.templates.set(newTemplate.id, newTemplate);
    return newTemplate;
  }

  async updateTemplate(
    id: string,
    updates: Partial<ImportTemplate>
  ): Promise<ImportTemplate | null> {
    const template = this.templates.get(id);
    if (!template) return null;

    const updatedTemplate: ImportTemplate = {
      ...template,
      ...updates,
      updatedAt: new Date(),
    };

    this.templates.set(id, updatedTemplate);
    return updatedTemplate;
  }

  async deleteTemplate(id: string): Promise<boolean> {
    return this.templates.delete(id);
  }

  async getTemplate(id: string): Promise<ImportTemplate | null> {
    return this.templates.get(id) || null;
  }

  async getTemplates(entityType?: string): Promise<ImportTemplate[]> {
    const templates = Array.from(this.templates.values());
    return entityType
      ? templates.filter((t) => t.entityType === entityType)
      : templates;
  }

  // File processing and preview
  async previewImport(file: File, templateId: string): Promise<ImportPreview> {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const data = await this.parseFile(file, template.fileFormat);
    const detectedFields = data.length > 0 ? Object.keys(data[0]) : [];

    // Generate suggested mappings based on field names
    const suggestedMappings = this.generateSuggestedMappings(
      detectedFields,
      template.fieldMappings
    );

    // Validate sample data
    const validationErrors = await this.validateSampleData(
      data.slice(0, 5),
      template
    );

    return {
      totalRows: data.length,
      sampleRows: data.slice(0, 5),
      detectedFields,
      suggestedMappings,
      validationErrors,
    };
  }

  private async parseFile(
    file: File,
    format: string
  ): Promise<Record<string, unknown>[]> {
    switch (format) {
      case "csv":
        return this.parseCSV(file);
      case "excel":
        return this.parseExcel(file);
      case "json":
        return this.parseJSON(file);
      default:
        throw new Error(`Unsupported file format: ${format}`);
    }
  }

  private async parseCSV(file: File): Promise<Record<string, unknown>[]> {
    const text = await file.text();
    const lines = text.split("\n").filter((line) => line.trim());

    if (lines.length === 0) return [];

    const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
    const data: Record<string, unknown>[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim().replace(/"/g, ""));
      const row: Record<string, unknown> = {};

      headers.forEach((header, index) => {
        row[header] = values[index] || "";
      });

      data.push(row);
    }

    return data;
  }

  private async parseExcel(file: File): Promise<Record<string, unknown>[]> {
    // This would use a library like xlsx to parse Excel files
    // For now, return empty array as placeholder
    return [];
  }

  private async parseJSON(file: File): Promise<Record<string, unknown>[]> {
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      return Array.isArray(data) ? data : [data];
    } catch (error) {
      throw new Error("Invalid JSON format");
    }
  }

  private generateSuggestedMappings(
    detectedFields: string[],
    templateMappings: ImportFieldMapping[]
  ): ImportFieldMapping[] {
    const suggestedMappings: ImportFieldMapping[] = [];

    templateMappings.forEach((templateMapping) => {
      const bestMatch = this.findBestFieldMatch(
        templateMapping.targetField,
        detectedFields
      );
      if (bestMatch) {
        suggestedMappings.push({
          ...templateMapping,
          sourceField: bestMatch,
        });
      }
    });

    return suggestedMappings;
  }

  private findBestFieldMatch(
    targetField: string,
    detectedFields: string[]
  ): string | null {
    const targetLower = targetField.toLowerCase();

    // Exact match
    const exactMatch = detectedFields.find(
      (field) => field.toLowerCase() === targetLower
    );
    if (exactMatch) return exactMatch;

    // Partial match
    const partialMatch = detectedFields.find(
      (field) =>
        field.toLowerCase().includes(targetLower) ||
        targetLower.includes(field.toLowerCase())
    );
    if (partialMatch) return partialMatch;

    // Levenshtein distance match (simplified)
    let bestMatch: string | null = null;
    let bestScore = 0.5; // Minimum similarity threshold

    detectedFields.forEach((field) => {
      const score = this.calculateSimilarity(targetLower, field.toLowerCase());
      if (score > bestScore) {
        bestScore = score;
        bestMatch = field;
      }
    });

    return bestMatch;
  }

  private calculateSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 1.0;

    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  private async validateSampleData(
    data: Record<string, unknown>[],
    template: ImportTemplate
  ): Promise<string[]> {
    const errors: string[] = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];

      for (const rule of template.validationRules) {
        const value = row[rule.field];
        const error = this.validateField(value, rule, i + 1);
        if (error) {
          errors.push(error);
        }
      }
    }

    return errors;
  }

  private validateField(
    value: unknown,
    rule: ImportValidationRule,
    rowNumber: number
  ): string | null {
    const fieldValue = String(value || "").trim();

    switch (rule.type) {
      case "required":
        if (!fieldValue) {
          return `Row ${rowNumber}: ${rule.errorMessage}`;
        }
        break;

      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (fieldValue && !emailRegex.test(fieldValue)) {
          return `Row ${rowNumber}: ${rule.errorMessage}`;
        }
        break;

      case "phone":
        const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
        if (fieldValue && !phoneRegex.test(fieldValue)) {
          return `Row ${rowNumber}: ${rule.errorMessage}`;
        }
        break;

      case "number":
        if (fieldValue && isNaN(Number(fieldValue))) {
          return `Row ${rowNumber}: ${rule.errorMessage}`;
        }
        break;

      case "date":
        if (fieldValue && isNaN(Date.parse(fieldValue))) {
          return `Row ${rowNumber}: ${rule.errorMessage}`;
        }
        break;

      case "custom":
        if (rule.customValidator) {
          try {
            // Safely evaluate custom validator
            const isValid = this.evaluateCustomValidator(
              fieldValue,
              rule.customValidator
            );
            if (!isValid) {
              return `Row ${rowNumber}: ${rule.errorMessage}`;
            }
          } catch (error) {
            return `Row ${rowNumber}: Custom validation error`;
          }
        }
        break;
    }

    return null;
  }

  private evaluateCustomValidator(value: string, validator: string): boolean {
    // This would implement safe JavaScript evaluation
    // For now, return true as placeholder
    return true;
  }

  // Import job management
  async startImportJob(
    file: File,
    templateId: string,
    mappings: ImportFieldMapping[],
    options: {
      skipDuplicates?: boolean;
      updateExisting?: boolean;
      batchSize?: number;
    } = {}
  ): Promise<string> {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    const jobId = this.generateId();
    const job: ImportJob = {
      id: jobId,
      templateId,
      fileName: file.name,
      fileSize: file.size,
      totalRows: 0,
      processedRows: 0,
      failedRows: 0,
      status: "PENDING",
      progress: 0,
      startTime: new Date(),
      errors: [],
      warnings: [],
      createdBy: "current-user",
    };

    this.jobs.set(jobId, job);
    this.notifyListeners(jobId, job);

    // Start processing asynchronously
    this.processImportJob(jobId, file, template, mappings, options).catch(
      (error) => {
        console.error("Import job failed:", error);
      }
    );

    return jobId;
  }

  private async processImportJob(
    jobId: string,
    file: File,
    template: ImportTemplate,
    mappings: ImportFieldMapping[],
    options: ImportOptions
  ): Promise<void> {
    const job = this.jobs.get(jobId);
    if (!job) return;

    try {
      job.status = "PROCESSING";
      this.notifyListeners(jobId, job);

      const data = await this.parseFile(file, template.fileFormat);
      job.totalRows = data.length;

      const batchSize = options.batchSize || 100;
      const batches = this.createBatches(data, batchSize);

      let imported = 0;
      let updated = 0;
      let skipped = 0;

      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];

        for (let j = 0; j < batch.length; j++) {
          const row = batch[j];
          const globalIndex = i * batchSize + j;

          try {
            // Transform data according to mappings
            const transformedData = this.transformRow(row, mappings);

            // Validate transformed data
            const validationErrors = await this.validateSampleData(
              [transformedData],
              template
            );
            if (validationErrors.length > 0) {
              job.errors.push({
                row: globalIndex + 1,
                field: "validation",
                message: validationErrors.join(", "),
                value: transformedData,
              });
              job.failedRows++;
              continue;
            }

            // Import data (this would call your actual import logic)
            const importResult = await this.importRecord(
              template.entityType,
              transformedData,
              options
            );

            if (importResult.created) {
              imported++;
            } else if (importResult.updated) {
              updated++;
            } else {
              skipped++;
            }
          } catch (error) {
            job.errors.push({
              row: globalIndex + 1,
              field: "import",
              message: error instanceof Error ? error.message : "Unknown error",
              value: row,
            });
            job.failedRows++;
          }

          job.processedRows++;
          job.progress = (job.processedRows / job.totalRows) * 100;

          // Update progress periodically
          if (globalIndex % 10 === 0) {
            this.notifyListeners(jobId, job);
          }
        }
      }

      job.status = "COMPLETED";
      job.endTime = new Date();
      job.result = { imported, updated, skipped };
      this.notifyListeners(jobId, job);
    } catch (error) {
      job.status = "FAILED";
      job.endTime = new Date();
      job.errors.push({
        row: 0,
        field: "system",
        message: error instanceof Error ? error.message : "Unknown error",
        value: null,
      });
      this.notifyListeners(jobId, job);
    }
  }

  private createBatches<T>(data: T[], batchSize: number): T[][] {
    const batches: T[][] = [];
    for (let i = 0; i < data.length; i += batchSize) {
      batches.push(data.slice(i, i + batchSize));
    }
    return batches;
  }

  private transformRow(
    row: Record<string, unknown>,
    mappings: ImportFieldMapping[]
  ): Record<string, unknown> {
    const transformed: Record<string, unknown> = {};

    mappings.forEach((mapping) => {
      const sourceValue = row[mapping.sourceField];

      if (
        sourceValue !== undefined &&
        sourceValue !== null &&
        sourceValue !== ""
      ) {
        let transformedValue: unknown = sourceValue;

        // Apply transformation if specified
        if (mapping.transform) {
          try {
            // Safe evaluation of transform expression
            transformedValue = this.evaluateTransform(
              sourceValue,
              mapping.transform
            );
          } catch (error) {
            console.warn(
              `Transform error for field ${mapping.targetField}:`,
              error
            );
            transformedValue = sourceValue;
          }
        }

        transformed[mapping.targetField] = transformedValue;
      } else if (mapping.defaultValue) {
        transformed[mapping.targetField] = mapping.defaultValue;
      } else if (mapping.required) {
        throw new Error(`Required field ${mapping.targetField} is missing`);
      }
    });

    return transformed;
  }

  private evaluateTransform(value: unknown, transform: string): unknown {
    // This would implement safe JavaScript evaluation
    // For now, handle common transformations
    if (transform.includes("new Date")) {
      return new Date(value as string | number | Date).toISOString();
    }
    if (transform.includes("parseInt")) {
      return parseInt(value as string);
    }
    if (transform.includes("parseFloat")) {
      return parseFloat(value as string);
    }
    return value;
  }

  private async importRecord(
    entityType: string,
    data: Record<string, unknown>,
    options: ImportOptions
  ): Promise<{ created: boolean; updated: boolean }> {
    // This would integrate with your actual API endpoints
    // For now, return mock result
    try {
      const response = await fetch(`/api/${entityType}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.status === 201) {
        return { created: true, updated: false };
      } else if (response.status === 200) {
        return { created: false, updated: true };
      } else {
        throw new Error(`Import failed with status ${response.status}`);
      }
    } catch (error) {
      // Try update if create fails and update is enabled
      if (options.updateExisting && data.id) {
        try {
          const response = await fetch(`/api/${entityType}/${data.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });

          if (response.status === 200) {
            return { created: false, updated: true };
          }
        } catch (updateError) {
          throw new Error(`Both create and update failed`);
        }
      }

      throw error;
    }
  }

  private notifyListeners(jobId: string, job: ImportJob): void {
    const listeners = this.eventListeners.get(jobId);
    if (listeners) {
      listeners.forEach((callback) => callback(job));
    }
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Job management
  async getJob(jobId: string): Promise<ImportJob | null> {
    return this.jobs.get(jobId) || null;
  }

  async getJobs(): Promise<ImportJob[]> {
    return Array.from(this.jobs.values());
  }

  async cancelJob(jobId: string): Promise<boolean> {
    const job = this.jobs.get(jobId);
    if (!job || job.status !== "PROCESSING") {
      return false;
    }

    job.status = "CANCELLED";
    job.endTime = new Date();
    this.notifyListeners(jobId, job);

    return true;
  }

  // Subscribe to job updates
  subscribe(jobId: string, callback: (job: ImportJob) => void): () => void {
    if (!this.eventListeners.has(jobId)) {
      this.eventListeners.set(jobId, []);
    }

    this.eventListeners.get(jobId)!.push(callback);

    // Return unsubscribe function
    return () => {
      const listeners = this.eventListeners.get(jobId);
      if (listeners) {
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    };
  }
}

// React hook for data import
export function useDataImport() {
  const [service] = useState(() => new DataImportService());
  const [templates, setTemplates] = useState<ImportTemplate[]>([]);
  const [jobs, setJobs] = useState<ImportJob[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const templateList = await service.getTemplates();
      setTemplates(templateList);
    } catch (error) {
      console.error("Failed to load templates:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadJobs = async () => {
    setLoading(true);
    try {
      const jobList = await service.getJobs();
      setJobs(jobList);
    } catch (error) {
      console.error("Failed to load jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const createTemplate = async (
    template: Omit<ImportTemplate, "id" | "createdAt" | "updatedAt">
  ) => {
    const newTemplate = await service.createTemplate(template);
    setTemplates((prev) => [...prev, newTemplate]);
    return newTemplate;
  };

  const updateTemplate = async (
    id: string,
    updates: Partial<ImportTemplate>
  ) => {
    const updatedTemplate = await service.updateTemplate(id, updates);
    if (updatedTemplate) {
      setTemplates((prev) =>
        prev.map((t) => (t.id === id ? updatedTemplate : t))
      );
    }
    return updatedTemplate;
  };

  const deleteTemplate = async (id: string) => {
    const success = await service.deleteTemplate(id);
    if (success) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    }
    return success;
  };

  const previewImport = async (file: File, templateId: string) => {
    return service.previewImport(file, templateId);
  };

  const startImportJob = async (
    file: File,
    templateId: string,
    mappings: ImportFieldMapping[],
    options?: ImportOptions
  ) => {
    const jobId = await service.startImportJob(
      file,
      templateId,
      mappings,
      options
    );

    // Subscribe to job updates
    const unsubscribe = service.subscribe(jobId, (job) => {
      setJobs((prev) => {
        const index = prev.findIndex((j) => j.id === job.id);
        if (index >= 0) {
          const newJobs = [...prev];
          newJobs[index] = job;
          return newJobs;
        }
        return [...prev, job];
      });
    });

    return { jobId, unsubscribe };
  };

  const cancelJob = async (jobId: string) => {
    const success = await service.cancelJob(jobId);
    if (success) {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? { ...j, status: "CANCELLED" as const, endTime: new Date() }
            : j
        )
      );
    }
    return success;
  };

  return {
    templates,
    jobs,
    loading,
    loadTemplates,
    loadJobs,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    previewImport,
    startImportJob,
    cancelJob,
    service,
  };
}

// React component for import progress
export function ImportProgress({ job }: { job: ImportJob }) {
  const getStatusColor = (status: ImportJob["status"]) => {
    switch (status) {
      case "PENDING":
        return "text-yellow-600";
      case "PROCESSING":
        return "text-blue-600";
      case "COMPLETED":
        return "text-green-600";
      case "FAILED":
        return "text-red-600";
      case "CANCELLED":
        return "text-gray-600";
      default:
        return "text-gray-600";
    }
  };

  const getStatusIcon = (status: ImportJob["status"]) => {
    switch (status) {
      case "PENDING":
        return "⏳";
      case "PROCESSING":
        return "🔄";
      case "COMPLETED":
        return "✅";
      case "FAILED":
        return "❌";
      case "CANCELLED":
        return "🚫";
      default:
        return "❓";
    }
  };

  return React.createElement(
    "div",
    {
      className: "border rounded-lg p-4 space-y-2",
    },
    [
      React.createElement(
        "div",
        { key: "header", className: "flex justify-between items-center" },
        [
          React.createElement(
            "h4",
            { key: "title", className: "font-medium" },
            `Import: ${job.fileName}`
          ),
          React.createElement(
            "span",
            {
              key: "status",
              className: `text-sm ${getStatusColor(job.status)}`,
            },
            [getStatusIcon(job.status), ` ${job.status}`]
          ),
        ]
      ),
      React.createElement("div", { key: "progress" }, [
        React.createElement(
          "div",
          { key: "bar", className: "w-full bg-gray-200 rounded-full h-2" },
          [
            React.createElement("div", {
              key: "fill",
              className:
                "bg-blue-600 h-2 rounded-full transition-all duration-300",
              style: { width: `${job.progress}%` },
            }),
          ]
        ),
        React.createElement(
          "div",
          { key: "text", className: "text-sm text-gray-600 mt-1" },
          `${job.processedRows} / ${job.totalRows} rows processed`
        ),
      ]),
      job.result
        ? React.createElement(
            "div",
            {
              key: "result",
              className: "text-sm text-gray-600",
            },
            [
              React.createElement(
                "p",
                { key: "summary" },
                `Imported: ${job.result.imported}, Updated: ${job.result.updated}, Skipped: ${job.result.skipped}`
              ),
            ]
          )
        : null,
      job.errors.length > 0
        ? React.createElement(
            "div",
            {
              key: "errors",
              className: "text-sm text-red-600",
            },
            [
              React.createElement(
                "p",
                { key: "title", className: "font-medium" },
                "Errors:"
              ),
              ...job.errors
                .slice(0, 3)
                .map((error, index) =>
                  React.createElement(
                    "p",
                    { key: index, className: "text-xs" },
                    `Row ${error.row}: ${error.message}`
                  )
                ),
              job.errors.length > 3
                ? React.createElement(
                    "p",
                    { key: "more", className: "text-xs" },
                    `...and ${job.errors.length - 3} more errors`
                  )
                : null,
            ]
          )
        : null,
    ]
  );
}
