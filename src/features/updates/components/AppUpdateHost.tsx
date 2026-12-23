"use client";

import { usePathname } from "next/navigation";
import { useAppUpdaterBoot } from "../hooks/useAppUpdater";
import { UpdateChangelogDialog } from "./UpdateChangelogDialog";
import { UpdateFloatingCard } from "./UpdateFloatingCard";

/**
 * Global auto-update controller mounted once in RootLayout.
 */
export function AppUpdateHost() {
  const pathname = usePathname();
  useAppUpdaterBoot(pathname);

  return (
    <>
      <UpdateFloatingCard />
      <UpdateChangelogDialog />
    </>
  );
}
