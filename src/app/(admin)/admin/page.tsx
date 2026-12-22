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
        <main className="mx-auto min-h-dvh max-w-6xl px-4 py-8">
          <div className="kb-skeleton h-20 w-full rounded-[var(--kb-radius-bento)]" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="kb-skeleton h-24 rounded-[var(--kb-radius-card)]"
              />
            ))}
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
