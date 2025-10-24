import { FileType } from "@/components/ui/file-upload";
import React from "react";

// File upload service
export class FileUploadService {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  // Upload single file
  async uploadFile(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<FileType> {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${this.baseUrl}/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result = await response.json();

      return {
        id: result.id,
        name: file.name,
        type: file.type,
        size: file.size,
        url: result.url,
        status: "success",
      };
    } catch (error) {
      throw new Error(
        `File upload failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // Upload multiple files
  async uploadFiles(
    files: File[],
    onProgress?: (fileIndex: number, progress: number) => void
  ): Promise<FileType[]> {
    const results: FileType[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const result = await this.uploadFile(file, (progress) => {
          onProgress?.(i, progress);
        });
        results.push(result);
      } catch (error) {
        results.push({
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type,
          size: file.size,
          status: "error",
          error: error instanceof Error ? error.message : "Upload failed",
        });
      }
    }

    return results;
  }

  // Delete file
  async deleteFile(fileId: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/files/${fileId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });

      return response.ok;
    } catch (error) {
      console.error("Delete file failed:", error);
      return false;
    }
  }

  // Get file info
  async getFileInfo(fileId: string): Promise<FileType | null> {
    try {
      const response = await fetch(`${this.baseUrl}/files/${fileId}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        return null;
      }

      const result = await response.json();
      return {
        id: result.id,
        name: result.name,
        type: result.type,
        size: result.size,
        url: result.url,
        status: "success",
      };
    } catch (error) {
      console.error("Get file info failed:", error);
      return null;
    }
  }
}

// Mock file upload service for development
export class MockFileUploadService extends FileUploadService {
  async uploadFile(
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<FileType> {
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      onProgress?.(i);
    }

    // Create mock URL
    const url = URL.createObjectURL(file);

    return {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: file.type,
      size: file.size,
      url,
      status: "success",
    };
  }

  async uploadFiles(
    files: File[],
    onProgress?: (fileIndex: number, progress: number) => void
  ): Promise<FileType[]> {
    const results: FileType[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const result = await this.uploadFile(file, (progress) => {
        onProgress?.(i, progress);
      });
      results.push(result);
    }

    return results;
  }

  async deleteFile(fileId: string): Promise<boolean> {
    // Mock delete - always succeeds
    return true;
  }

  async getFileInfo(fileId: string): Promise<FileType | null> {
    // Mock get info - returns null
    return null;
  }
}

// File validation utilities
export const fileValidation = {
  // Check if file type is allowed
  isFileTypeAllowed(file: File, allowedTypes: string[]): boolean {
    const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
    return allowedTypes.some((type) => {
      if (type.startsWith(".")) {
        return fileExtension === type;
      }
      if (type.includes("/*")) {
        const baseType = type.split("/*")[0];
        return file.type.startsWith(baseType);
      }
      return file.type === type;
    });
  },

  // Check if file size is within limit
  isFileSizeValid(file: File, maxSize: number): boolean {
    return file.size <= maxSize;
  },

  // Validate image dimensions
  validateImageDimensions(
    file: File,
    maxWidth: number,
    maxHeight: number
  ): Promise<boolean> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(img.src);
        resolve(img.width <= maxWidth && img.height <= maxHeight);
      };
      img.onerror = () => {
        URL.revokeObjectURL(img.src);
        resolve(false);
      };
      img.src = URL.createObjectURL(file);
    });
  },

  // Get file preview URL
  getPreviewUrl(file: File): string | null {
    if (file.type.startsWith("image/")) {
      return URL.createObjectURL(file);
    }
    return null;
  },

  // Revoke preview URL
  revokePreviewUrl(url: string): void {
    URL.revokeObjectURL(url);
  },
};

// File format utilities
export const fileFormats = {
  // Image formats
  images: [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"],

  // Document formats
  documents: [".pdf", ".doc", ".docx", ".txt", ".rtf"],

  // Spreadsheet formats
  spreadsheets: [".xls", ".xlsx", ".csv"],

  // Presentation formats
  presentations: [".ppt", ".pptx"],

  // Video formats
  videos: [".mp4", ".avi", ".mov", ".wmv", ".flv"],

  // Audio formats
  audio: [".mp3", ".wav", ".ogg", ".aac"],

  // Archive formats
  archives: [".zip", ".rar", ".7z", ".tar", ".gz"],
};

// File size utilities
export const fileSizes = {
  KB: 1024,
  MB: 1024 * 1024,
  GB: 1024 * 1024 * 1024,

  // Format file size for display
  format: (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";

    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  },

  // Parse file size string to bytes
  parse: (sizeStr: string): number => {
    const match = sizeStr.match(/^(\d+(?:\.\d+)?)\s*(KB|MB|GB|TB)?$/i);
    if (!match) return 0;

    const value = parseFloat(match[1]);
    const unit = match[2]?.toUpperCase() || "BYTES";

    switch (unit) {
      case "KB":
        return value * fileSizes.KB;
      case "MB":
        return value * fileSizes.MB;
      case "GB":
        return value * fileSizes.GB;
      case "TB":
        return value * fileSizes.GB * 1024;
      default:
        return value;
    }
  },
};

// File upload hooks
export function useFileUpload(service: FileUploadService) {
  const [isUploading, setIsUploading] = React.useState(false);
  const [progress, setProgress] = React.useState<Record<string, number>>({});
  const [error, setError] = React.useState<string | null>(null);

  const uploadFile = React.useCallback(
    async (
      file: File,
      onProgress?: (progress: number) => void
    ): Promise<FileType> => {
      setIsUploading(true);
      setError(null);

      try {
        const result = await service.uploadFile(file, (progress) => {
          setProgress((prev) => ({ ...prev, [file.name]: progress }));
          onProgress?.(progress);
        });

        return result;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Upload failed";
        setError(errorMessage);
        throw err;
      } finally {
        setIsUploading(false);
        setProgress((prev) => {
          const newProgress = { ...prev };
          delete newProgress[file.name];
          return newProgress;
        });
      }
    },
    [service]
  );

  const uploadFiles = React.useCallback(
    async (
      files: File[],
      onProgress?: (fileIndex: number, progress: number) => void
    ): Promise<FileType[]> => {
      setIsUploading(true);
      setError(null);

      try {
        const results = await service.uploadFiles(
          files,
          (fileIndex, progress) => {
            setProgress((prev) => ({
              ...prev,
              [files[fileIndex].name]: progress,
            }));
            onProgress?.(fileIndex, progress);
          }
        );

        return results;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Upload failed";
        setError(errorMessage);
        throw err;
      } finally {
        setIsUploading(false);
        setProgress({});
      }
    },
    [service]
  );

  const deleteFile = React.useCallback(
    async (fileId: string): Promise<boolean> => {
      try {
        return await service.deleteFile(fileId);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Delete failed";
        setError(errorMessage);
        return false;
      }
    },
    [service]
  );

  return {
    uploadFile,
    uploadFiles,
    deleteFile,
    isUploading,
    progress,
    error,
    clearError: () => setError(null),
  };
}

// Create file upload service instance
export function createFileUploadService(): FileUploadService {
  const baseUrl = process.env.NEXT_PUBLIC_UPLOAD_URL || "http://localhost:3001";
  const apiKey = process.env.NEXT_PUBLIC_UPLOAD_API_KEY || "";

  if (process.env.NODE_ENV === "development") {
    return new MockFileUploadService(baseUrl, apiKey);
  }

  return new FileUploadService(baseUrl, apiKey);
}
