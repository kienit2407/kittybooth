"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminSignOutIcon } from "@/components/icons/AdminSignOutIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { kittyToast } from "@/components/ui/KittyToast";

export function AdminLogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/v1/admin/auth/logout", { method: "POST" });
      kittyToast.success({
        id: "admin-logout",
        title: "Đã đăng xuất quản trị",
      });
      router.replace("/admin/login");
      router.refresh();
    } catch {
      kittyToast.error({
        id: "admin-logout-err",
        title: "Đăng xuất thất bại",
        description: "Vui lòng thử lại sau giây lát.",
      });
      setLoading(false);
    }
  }

  return (
    <KittyButton
      variant="neutral"
      size="sm"
      loading={loading}
      leftIcon={<AdminSignOutIcon className="h-4 w-4" />}
      onClick={handleLogout}
    >
      Đăng xuất
    </KittyButton>
  );
}
