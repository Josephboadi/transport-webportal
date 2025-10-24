"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { PERMISSIONS } from "@/lib/permissions";
import { useAuth } from "@/providers/AuthProvider";
import { User, UserStatus, UserType } from "@/types/backend";
import Link from "next/link";

export default function Home() {
  const { isAuthenticated, user } = useAuth();

  // Verify types are importable
  const sampleUser: User = {
    id: "1",
    email: "test@example.com",
    firstName: "John",
    lastName: "Doe",
    userType: UserType.ADMIN,
    status: UserStatus.ACTIVE,
    emailVerified: true,
    phoneVerified: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center max-w-2xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-foreground mb-4">
          Welcome to Transport Web Portal
        </h1>
        <p className="text-muted-foreground mb-8">
          Your gateway to seamless transportation services.
        </p>

        {isAuthenticated ? (
          <div className="space-y-6">
            <p className="text-lg text-foreground">
              Welcome back, {user?.firstName} {user?.lastName}!
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <PermissionGuard
                permissions={[PERMISSIONS.ANALYTICS_READ]}
                fallback={
                  <div className="p-4 border rounded-lg bg-gray-50">
                    <p className="text-sm text-gray-500">
                      Admin access required
                    </p>
                  </div>
                }
              >
                <Link
                  href="/admin"
                  className="block p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <h3 className="font-medium text-foreground">
                    Admin Dashboard
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Manage the system
                  </p>
                </Link>
              </PermissionGuard>

              <PermissionGuard
                permissions={[PERMISSIONS.BOOKING_READ]}
                fallback={
                  <div className="p-4 border rounded-lg bg-gray-50">
                    <p className="text-sm text-gray-500">
                      Booking access required
                    </p>
                  </div>
                }
              >
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium text-foreground">My Bookings</h3>
                  <p className="text-sm text-muted-foreground">
                    View your trips
                  </p>
                </div>
              </PermissionGuard>

              <PermissionGuard
                permissions={[PERMISSIONS.USER_UPDATE]}
                fallback={
                  <div className="p-4 border rounded-lg bg-gray-50">
                    <p className="text-sm text-gray-500">
                      Profile edit required
                    </p>
                  </div>
                }
              >
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium text-foreground">
                    Profile Settings
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Update your information
                  </p>
                </div>
              </PermissionGuard>

              <PermissionGuard
                permissions={[PERMISSIONS.TRIP_CREATE]}
                fallback={
                  <div className="p-4 border rounded-lg bg-gray-50">
                    <p className="text-sm text-gray-500">
                      Trip creation required
                    </p>
                  </div>
                }
              >
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium text-foreground">Create Trip</h3>
                  <p className="text-sm text-muted-foreground">
                    Schedule a new trip
                  </p>
                </div>
              </PermissionGuard>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Link
              href="/auth/login"
              className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Sign In
            </Link>
            <p className="text-sm text-muted-foreground">
              Please sign in to access the portal features.
            </p>
          </div>
        )}

        {/* <p className="text-xs text-muted-foreground mt-8">
          Backend types integrated successfully. Sample user:{" "}
          {sampleUser.firstName} {sampleUser.lastName}
        </p> */}
      </div>
    </div>
  );
}
