import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardSidebarFull } from "@/components/dashboard/DashboardSidebarFull";
import { DashboardTopbar } from "@/components/dashboard/DashboardTopbar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");

  return (
    <div className="min-h-screen flex" style={{ background: "#0a0a1a" }}>
      <DashboardSidebarFull role={(session.user as any).role ?? "USER"} />
      <div className="flex-1 flex flex-col min-h-screen lg:ml-64">
        <DashboardTopbar user={session.user as any} />
        <main className="flex-1 p-4 lg:p-6 pt-20 lg:pt-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
