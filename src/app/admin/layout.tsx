import { AdminLayout } from "@/components/admin/AdminLayout";
import { ServerProtectedLayout } from "@/components/ServerProtectedLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ServerProtectedLayout
      requiredPermissions={["analytics:read"]}
      requireAll={false}
    >
      <AdminLayout>{children}</AdminLayout>
    </ServerProtectedLayout>
  );
}
