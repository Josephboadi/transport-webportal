"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import {
  PERMISSIONS,
  PERMISSION_GROUPS,
  type Permission,
} from "@/lib/permissions";
import { ROLES, ROLE_PERMISSIONS, type Role } from "@/lib/roles";
import { useState } from "react";

interface PermissionItemProps {
  permission: Permission;
  isAssigned: boolean;
  onToggle: (permission: Permission) => void;
  canEdit: boolean;
}

function PermissionItem({
  permission,
  isAssigned,
  onToggle,
  canEdit,
}: PermissionItemProps) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={isAssigned}
          onChange={() => onToggle(permission)}
          disabled={!canEdit}
          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded disabled:opacity-50"
        />
        <label className="ml-3 text-sm font-medium text-gray-700">
          {permission}
        </label>
      </div>
    </div>
  );
}

interface RolePermissionsCardProps {
  role: Role;
  assignedPermissions: Permission[];
  onPermissionToggle: (role: Role, permission: Permission) => void;
  canEdit: boolean;
}

function RolePermissionsCard({
  role,
  assignedPermissions,
  onPermissionToggle,
  canEdit,
}: RolePermissionsCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {role.replace("_", " ").toUpperCase()}
          </h3>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-indigo-600 hover:text-indigo-500 text-sm font-medium"
          >
            {isExpanded ? "Collapse" : "Expand"}
          </button>
        </div>

        {isExpanded && (
          <div className="mt-4 space-y-4">
            {Object.entries(PERMISSION_GROUPS).map(
              ([groupName, permissions]) => (
                <div key={groupName} className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">
                    {groupName.replace("_", " ").toUpperCase()}
                  </h4>
                  <div className="space-y-2">
                    {permissions.map((permission) => (
                      <PermissionItem
                        key={permission}
                        permission={permission}
                        isAssigned={assignedPermissions.includes(permission)}
                        onToggle={(perm) => onPermissionToggle(role, perm)}
                        canEdit={canEdit}
                      />
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PermissionsPage() {
  const [rolePermissions, setRolePermissions] =
    useState<Record<Role, Permission[]>>(ROLE_PERMISSIONS);

  const handlePermissionToggle = (role: Role, permission: Permission) => {
    setRolePermissions((prev) => {
      const currentPermissions = prev[role] || [];
      const hasPermission = currentPermissions.includes(permission);

      return {
        ...prev,
        [role]: hasPermission
          ? currentPermissions.filter((p) => p !== permission)
          : [...currentPermissions, permission],
      };
    });
  };

  const handleSaveChanges = () => {
    // Here you would call the backend API to save the changes
    console.log("Saving role permissions:", rolePermissions);
    // TODO: Implement API call to update role permissions
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Permission Management
          </h1>
          <p className="mt-2 text-gray-600">
            Manage role-based permissions for the admin portal
          </p>
        </div>
        <PermissionGuard
          permissions={[PERMISSIONS.PERMISSION_ASSIGN]}
          fallback={null}
        >
          <button
            onClick={handleSaveChanges}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Save Changes
          </button>
        </PermissionGuard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(ROLES).map((role) => (
          <RolePermissionsCard
            key={role}
            role={role}
            assignedPermissions={rolePermissions[role] || []}
            onPermissionToggle={handlePermissionToggle}
            canEdit={true} // In a real app, this would check if current user can edit this role
          />
        ))}
      </div>

      {/* Permission Groups Overview */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Permission Groups
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(PERMISSION_GROUPS).map(
              ([groupName, permissions]) => (
                <div key={groupName} className="border rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">
                    {groupName.replace("_", " ").toUpperCase()}
                  </h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {permissions.map((permission) => (
                      <li key={permission} className="flex items-center">
                        <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
                        {permission}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
