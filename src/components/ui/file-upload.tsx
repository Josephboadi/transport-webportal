import { AlertCircle, File, FileText, Image, Upload, X } from "lucide-react";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "./button";
import { Progress } from "./progress";

// File types
export interface FileType {
  id: string;
  name: string;
  type: string;
  size: number;
  url?: string;
  preview?: string;
  status: "pending" | "uploading" | "success" | "error";
  progress?: number;
  error?: string;
  file?: File; // Store original file for retry
}

// File upload configuration
export interface FileUploadConfig {
  accept?: Record<string, string[]>;
  maxSize?: number;
  maxFiles?: number;
  multiple?: boolean;
  autoUpload?: boolean;
  showPreview?: boolean;
  onUpload?: (files: File[]) => Promise<FileType[]>;
  onRemove?: (fileId: string) => void;
  className?: string;
}

// Default file types
const DEFAULT_ACCEPT = {
  "image/*": [".jpg", ".jpeg", ".png", ".gif", ".webp"],
  "application/pdf": [".pdf"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "text/plain": [".txt"],
};

// File size limits (in bytes)
const DEFAULT_MAX_SIZE = 10 * 1024 * 1024; // 10MB
const DEFAULT_MAX_FILES = 5;

// File type icons
const getFileIcon = (type: string) => {
  if (type.startsWith("image/")) return <Image className="h-4 w-4" />;
  if (type.includes("pdf")) return <FileText className="h-4 w-4" />;
  return <File className="h-4 w-4" />;
};

// Format file size
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

// Validate file
const validateFile = (file: File, config: FileUploadConfig): string | null => {
  if (config.maxSize && file.size > config.maxSize) {
    return `File size must be less than ${formatFileSize(config.maxSize)}`;
  }

  if (config.accept) {
    const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
    const acceptedExtensions = Object.values(config.accept).flat();

    if (!acceptedExtensions.includes(fileExtension)) {
      return "File type not accepted";
    }
  }

  return null;
};

// File upload component
export function FileUpload({
  accept = DEFAULT_ACCEPT,
  maxSize = DEFAULT_MAX_SIZE,
  maxFiles = DEFAULT_MAX_FILES,
  multiple = true,
  autoUpload = true,
  showPreview = true,
  onUpload,
  onRemove,
  className = "",
}: FileUploadConfig) {
  const [files, setFiles] = useState<FileType[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Handle file drop
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const validFiles: File[] = [];
      const errors: string[] = [];

      // Validate files
      acceptedFiles.forEach((file) => {
        const error = validateFile(file, { accept, maxSize });
        if (error) {
          errors.push(`${file.name}: ${error}`);
        } else {
          validFiles.push(file);
        }
      });

      // Check file limit
      if (files.length + validFiles.length > maxFiles) {
        errors.push(`Maximum ${maxFiles} files allowed`);
        return;
      }

      // Show errors
      if (errors.length > 0) {
        errors.forEach((error) => {
          console.error(error);
          // You could show these errors in a toast or alert
        });
      }

      // Process valid files
      if (validFiles.length > 0) {
        const newFiles: FileType[] = validFiles.map((file) => ({
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          type: file.type,
          size: file.size,
          preview: file.type.startsWith("image/")
            ? URL.createObjectURL(file)
            : undefined,
          status: "pending",
          file: file, // Store original file
        }));

        setFiles((prev) => [...prev, ...newFiles]);

        // Auto upload if enabled
        if (autoUpload && onUpload) {
          await uploadFiles(newFiles, validFiles);
        }
      }
    },
    [files.length, maxFiles, accept, maxSize, autoUpload, onUpload]
  );

  // Upload files
  const uploadFiles = async (fileTypes: FileType[], fileObjects: File[]) => {
    if (!onUpload) return;

    setIsUploading(true);

    try {
      // Update status to uploading
      setFiles((prev) =>
        prev.map((file) =>
          fileTypes.some((f) => f.id === file.id)
            ? { ...file, status: "uploading", progress: 0 }
            : file
        )
      );

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setFiles((prev) =>
          prev.map((file) =>
            fileTypes.some((f) => f.id === file.id) &&
            file.status === "uploading"
              ? { ...file, progress: Math.min((file.progress || 0) + 10, 90) }
              : file
          )
        );
      }, 200);

      // Upload files
      const uploadedFiles = await onUpload(fileObjects);

      // Clear progress interval
      clearInterval(progressInterval);

      // Update file status
      setFiles((prev) =>
        prev.map((file) => {
          const uploadedFile = uploadedFiles.find((f) => f.name === file.name);
          if (uploadedFile) {
            return {
              ...file,
              status: "success",
              progress: 100,
              url: uploadedFile.url,
            };
          }
          return file;
        })
      );
    } catch (error) {
      // Update error status
      setFiles((prev) =>
        prev.map((file) =>
          fileTypes.some((f) => f.id === file.id)
            ? { ...file, status: "error", error: "Upload failed" }
            : file
        )
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Remove file
  const removeFile = (fileId: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== fileId));
    onRemove?.(fileId);
  };

  // Retry upload
  const retryUpload = async (fileId: string) => {
    const file = files.find((f) => f.id === fileId);
    if (file && file.file && onUpload) {
      await uploadFiles([file], [file.file]);
    }
  };

  // Setup dropzone
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple,
    disabled: isUploading,
  });

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-gray-300 hover:border-gray-400"
        } ${isUploading ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <input {...getInputProps()} />
        <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
        <p className="text-lg font-medium text-gray-900 mb-2">
          {isDragActive
            ? "Drop files here"
            : `Drag & drop files here, or click to select`}
        </p>
        <p className="text-sm text-gray-500">
          {multiple ? `Up to ${maxFiles} files` : "Single file"} • Max{" "}
          {formatFileSize(maxSize)}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {Object.entries(accept).map(([mimeType, extensions]) => (
            <span
              key={mimeType}
              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
            >
              {extensions.join(", ")}
            </span>
          ))}
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-gray-900">Files</h4>
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center space-x-3 p-3 border rounded-lg bg-white"
            >
              {/* File preview */}
              {showPreview && file.preview && (
                <div className="flex-shrink-0">
                  <img
                    src={file.preview}
                    alt={file.name}
                    className="h-10 w-10 object-cover rounded"
                  />
                </div>
              )}

              {/* File icon */}
              {!showPreview || !file.preview ? (
                <div className="flex-shrink-0 text-gray-400">
                  {getFileIcon(file.type)}
                </div>
              ) : null}

              {/* File info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {file.name}
                </p>
                <p className="text-sm text-gray-500">
                  {formatFileSize(file.size)}
                </p>
              </div>

              {/* Upload progress */}
              {file.status === "uploading" && (
                <div className="flex-1 max-w-xs">
                  <Progress value={file.progress || 0} className="h-2" />
                </div>
              )}

              {/* Status */}
              <div className="flex-shrink-0">
                {file.status === "success" && (
                  <span className="text-green-600 text-sm">Uploaded</span>
                )}
                {file.status === "error" && (
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span className="text-red-600 text-sm">
                      {file.error || "Failed"}
                    </span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex-shrink-0 flex space-x-2">
                {file.status === "error" && onUpload && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => retryUpload(file.id)}
                    disabled={isUploading}
                  >
                    Retry
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(file.id)}
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Manual upload button */}
      {!autoUpload && files.length > 0 && onUpload && (
        <div className="flex justify-end">
          <Button
            onClick={() => {
              const pendingFiles = files.filter(
                (f) => f.status === "pending" && f.file
              );
              const fileObjects = pendingFiles.map((f) => f.file!);
              uploadFiles(pendingFiles, fileObjects);
            }}
            disabled={isUploading || files.every((f) => f.status !== "pending")}
          >
            {isUploading ? "Uploading..." : "Upload Files"}
          </Button>
        </div>
      )}
    </div>
  );
}

// Single file upload component
export function SingleFileUpload(config: Omit<FileUploadConfig, "multiple">) {
  return <FileUpload {...config} multiple={false} maxFiles={1} />;
}

// Image upload component
export function ImageUpload(config: Omit<FileUploadConfig, "accept">) {
  return (
    <FileUpload
      {...config}
      accept={{
        "image/*": [".jpg", ".jpeg", ".png", ".gif", ".webp"],
      }}
      showPreview={true}
    />
  );
}

// Document upload component
export function DocumentUpload(config: Omit<FileUploadConfig, "accept">) {
  return (
    <FileUpload
      {...config}
      accept={{
        "application/pdf": [".pdf"],
        "application/msword": [".doc"],
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
          [".docx"],
        "text/plain": [".txt"],
      }}
      showPreview={false}
    />
  );
}
