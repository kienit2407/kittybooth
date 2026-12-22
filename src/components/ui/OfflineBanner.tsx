"use client";

import { useEffect, useRef, useState } from "react";
import { OfflineCloudIcon } from "@/components/icons/OfflineCloudIcon";
import { kittyToast } from "@/components/ui/KittyToast";

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    const syncStatus = () => {
      const offline = !navigator.onLine;
      setIsOffline(offline);

      if (offline) {
        wasOfflineRef.current = true;
      } else if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        kittyToast.success({
          id: "network-restored",
          title: "Đã kết nối lại mạng",
          description: "Mọi tính năng trực tuyến của KittyBooth đã sẵn sàng.",
        });
      }
    };

    syncStatus();
    window.addEventListener("online", syncStatus);
    window.addEventListener("offline", syncStatus);
    return () => {
      window.removeEventListener("online", syncStatus);
      window.removeEventListener("offline", syncStatus);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-[var(--z-header)] flex items-center justify-center gap-2.5 border-b border-[var(--kb-warning)]/30 bg-[var(--kb-warning-soft)] px-4 py-2 text-center text-sm font-extrabold text-[var(--kb-warning)]"
    >
      <OfflineCloudIcon className="h-4 w-4" />
      <span>
        Đang ngoại tuyến — bạn vẫn có thể xem ảnh đã lưu cục bộ trên máy.
      </span>
    </div>
  );
}
