/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { Button } from "@/components/ui/button";
import { useCreateDriver } from "@/hooks/useDrivers";
import { useUsers } from "@/hooks/useUsers";
import { PERMISSIONS } from "@/lib/permissions";
import { User } from "@/types/backend";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

// Background check status options for consistency
const BACKGROUND_CHECK_STATUS_OPTIONS = [
  { value: "", label: "Select status" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "EXPIRED", label: "Expired" },
  { value: "NOT_REQUIRED", label: "Not Required" },
];

export default function CreateDriverPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const createDriverMutation = useCreateDriver();

  // Fetch users to select from
  const { data: usersData, isLoading: usersLoading } = useUsers({
    limit: 100,
    filters: {
      search: userSearchTerm,
      userType: "PASSENGER", // Only show passengers who can become drivers
    },
  });

  const users = useMemo(() => {
    return Array.isArray(usersData?.data) ? usersData.data : [];
  }, [usersData]);

  const [formData, setFormData] = useState({
    userId: "",
    licenseNumber: "",
    licenseExpiryDate: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    backgroundCheckDate: "",
    backgroundCheckStatus: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Create payload matching backend schema
      const payload: any = {
        userId: formData.userId,
        licenseNumber: formData.licenseNumber,
        licenseExpiryDate: formData.licenseExpiryDate, // Keep as YYYY-MM-DD string
        emergencyContactName: formData.emergencyContactName,
        emergencyContactPhone: formData.emergencyContactPhone,
      };

      // Add optional fields only if they have values
      if (formData.backgroundCheckDate) {
        payload.backgroundCheckDate = formData.backgroundCheckDate;
      }
      if (formData.backgroundCheckStatus) {
        payload.backgroundCheckStatus = formData.backgroundCheckStatus;
      }

      await createDriverMutation.mutateAsync(payload as any);
      router.push("/admin/drivers");
    } catch (error) {
      console.error("Error creating driver:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.DRIVER_CREATE]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&#39;t have permission to create drivers.
            </p>
            <Link href="/admin/drivers">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Drivers
              </Button>
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Link href="/admin/drivers">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Create New Driver
            </h1>
            <p className="mt-2 text-gray-600">
              Add a new driver to the system with required license and emergency
              contact information.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Driver Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Fill in the required details below to create a new driver account.
            </p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-6 gap-6">
                {/* User ID - Required field */}
                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="userId"
                    className="block text-sm font-medium text-gray-700"
                  >
                    User *
                  </label>
                  <div className="relative">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search for a user..."
                        value={userSearchTerm}
                        onChange={(e) => {
                          setUserSearchTerm(e.target.value);
                          setShowUserDropdown(true);
                        }}
                        onFocus={() => setShowUserDropdown(true)}
                        className="mt-1 block w-full py-2 pl-10 pr-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        required
                      />
                    </div>

                    {showUserDropdown && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                        {usersLoading ? (
                          <div className="p-3 text-sm text-gray-500">
                            Loading users...
                          </div>
                        ) : users.length === 0 ? (
                          <div className="p-3 text-sm text-gray-500">
                            No users found
                          </div>
                        ) : (
                          users.map((user: User) => (
                            <div
                              key={user.id}
                              className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                              onClick={() => {
                                setFormData((prev) => ({
                                  ...prev,
                                  userId: user.id,
                                }));
                                setUserSearchTerm(
                                  `${user.firstName} ${user.lastName} (${user.email})`
                                );
                                setShowUserDropdown(false);
                              }}
                            >
                              <div className="font-medium">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="text-gray-500">{user.email}</div>
                              <div className="text-xs text-gray-400">
                                ID: {user.id.slice(-6)}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* License Number - Required field */}
                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="licenseNumber"
                    className="block text-sm font-medium text-gray-700"
                  >
                    License Number *
                  </label>
                  <input
                    type="text"
                    id="licenseNumber"
                    name="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={handleChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>

                {/* License Expiry Date - Required field */}
                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="licenseExpiryDate"
                    className="block text-sm font-medium text-gray-700"
                  >
                    License Expiry Date *
                  </label>
                  <input
                    type="date"
                    id="licenseExpiryDate"
                    name="licenseExpiryDate"
                    value={formData.licenseExpiryDate}
                    onChange={handleChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>

                {/* Emergency Contact Name - Required field */}
                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="emergencyContactName"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Emergency Contact Name *
                  </label>
                  <input
                    type="text"
                    id="emergencyContactName"
                    name="emergencyContactName"
                    value={formData.emergencyContactName}
                    onChange={handleChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>

                {/* Emergency Contact Phone - Required field */}
                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="emergencyContactPhone"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Emergency Contact Phone *
                  </label>
                  <input
                    type="tel"
                    id="emergencyContactPhone"
                    name="emergencyContactPhone"
                    value={formData.emergencyContactPhone}
                    onChange={handleChange}
                    placeholder="+1234567890"
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>

                {/* Background Check Date - Optional field */}
                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="backgroundCheckDate"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Background Check Date
                  </label>
                  <input
                    type="date"
                    id="backgroundCheckDate"
                    name="backgroundCheckDate"
                    value={formData.backgroundCheckDate}
                    onChange={handleChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>

                {/* Background Check Status - Optional field */}
                <div className="col-span-6 sm:col-span-3">
                  <label
                    htmlFor="backgroundCheckStatus"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Background Check Status
                  </label>
                  <select
                    id="backgroundCheckStatus"
                    name="backgroundCheckStatus"
                    value={formData.backgroundCheckStatus}
                    onChange={handleChange}
                    className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  >
                    {BACKGROUND_CHECK_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Driver"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </PermissionGuard>
  );
}
