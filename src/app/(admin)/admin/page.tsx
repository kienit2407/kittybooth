import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminDashboardShell } from "@/features/admin/components/AdminDashboardShell";
import { getServerAdminSession } from "@/lib/auth/admin-guard";

export const metadata = {
  title: "Quản trị viên",
};

export default async function AdminHomePage() {
  const session = await getServerAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <Suspense
      fallback={
        <main className="grid min-h-dvh w-full gap-4 lg:grid-cols-[248px_minmax(0,1fr)]">
          <div className="kb-skeleton hidden h-dvh lg:block" />
          <div className="px-4 py-5 sm:px-6 lg:px-8">
            <div className="kb-skeleton h-10 w-48 rounded-[var(--kb-radius-control)]" />
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="kb-skeleton h-24 rounded-[var(--kb-radius-card)]"
                />
              ))}
            </div>
          </div>
        </main>
      }
    >
      <AdminDashboardShell
        admin={{
          email: session.email,
          name: session.name,
          picture: session.picture,
        }}
      />
    </Suspense>
  );
}
