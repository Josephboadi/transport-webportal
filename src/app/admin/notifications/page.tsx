"use client";

import { PermissionGuard } from "@/components/auth/PermissionGuard";
import { NotificationTable } from "@/components/notifications/NotificationTable";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNotificationStats } from "@/hooks/useNotifications";
import { PERMISSIONS } from "@/lib/permissions";
import { Bell, Mail, Send, TrendingUp } from "lucide-react";
import { Suspense } from "react";

export default function NotificationsPage() {
  const { data: stats, isLoading: statsLoading } = useNotificationStats();

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Notifications</h2>
        <div className="flex items-center space-x-2">
          <PermissionGuard permission={PERMISSIONS.NOTIFICATION_SEND}>
            <Button>Send Notification</Button>
          </PermissionGuard>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Notifications
            </CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "--" : stats?.totalNotifications || 0}
            </div>
            <p className="text-xs text-muted-foreground">+0% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "--" : stats?.unreadNotifications || 0}
            </div>
            <p className="text-xs text-muted-foreground">+0% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sent Today</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "--" : stats?.sentToday || 0}
            </div>
            <p className="text-xs text-muted-foreground">+0% from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Sent This Week
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "--" : stats?.sentThisWeek || 0}
            </div>
            <p className="text-xs text-muted-foreground">+0% from last week</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Notification Management</CardTitle>
          <CardDescription>
            Manage notifications, send bulk messages, and track delivery status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div>Loading notifications...</div>}>
            <NotificationTable />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
