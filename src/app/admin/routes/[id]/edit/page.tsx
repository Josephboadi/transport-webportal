"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { RouteForm } from "@/components/routes/RouteForm";
// import { RouteForm } from "@/components/routes/RouteForm";
import { Button } from "@/components/ui/button";
import { useRoute } from "@/hooks/useRoutes";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function EditRoutePage() {
  const params = useParams();
  const router = useRouter();
  const routeId = params.id as string;

  const { data: route, isLoading, error } = useRoute(routeId);

  const handleSuccess = () => {
    router.push(`/admin/routes/${routeId}`);
  };

  const handleCancel = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading route...</span>
        </div>
      </div>
    );
  }

  if (error || !route) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Route Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            The route you&#39;re trying to edit doesn&#39;t exist or you
            don&#39;t have permission to edit it.
          </p>
          <Link href="/admin/routes">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Routes
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <PermissionGuard
      permissions={[PERMISSIONS.ROUTE_UPDATE]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&#39;t have permission to edit routes.
            </p>
            <Link href="/admin/routes">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Routes
              </Button>
            </Link>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Link href={`/admin/routes/${routeId}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Route</h1>
            <p className="mt-2 text-gray-600">
              Update information for {route.routeName}
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              Route Information
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Modify the route details below. Changes will be saved immediately.
            </p>
          </div>
          <div className="p-6">
            <RouteForm
              route={route}
              onSuccess={handleSuccess}
              onCancel={handleCancel}
            />
          </div>
        </div>
      </div>
    </PermissionGuard>
  );
}
