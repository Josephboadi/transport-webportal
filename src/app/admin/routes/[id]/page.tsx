"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { RouteDetails } from "@/components/routes/RouteDetails";
// import { RouteDetails } from "@/components/routes/RouteDetails";
import { Button } from "@/components/ui/button";
import { useRoute } from "@/hooks/useRoutes";
import { PERMISSIONS } from "@/lib/permissions";
import { ArrowLeft, Edit, Loader2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function RouteDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const routeId = params.id as string;

  const { data: route, isLoading, error } = useRoute(routeId);
  console.log("Route detail=======================================, ", route);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading route details...</span>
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
            The route you&#39;re looking for doesn&#39;t exist or you don&#39;t
            have permission to view it.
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
      permissions={[PERMISSIONS.ROUTE_READ]}
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don&#39;t have permission to view route details.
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
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/admin/routes">
              <Button variant="outline" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Route Details
              </h1>
              <p className="mt-2 text-gray-600">
                View detailed information about {route.routeName}
              </p>
            </div>
          </div>

          <PermissionGuard
            permissions={[PERMISSIONS.ROUTE_UPDATE]}
            fallback={null}
          >
            <Link href={`/admin/routes/${routeId}/edit`}>
              <Button>
                <Edit className="mr-2 h-4 w-4" />
                Edit Route
              </Button>
            </Link>
          </PermissionGuard>
        </div>

        {/* Route Details */}
        <RouteDetails route={route} />
      </div>
    </PermissionGuard>
  );
}
