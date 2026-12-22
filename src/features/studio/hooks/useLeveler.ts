"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LevelerReading } from "../core/studio-types";

interface IOSDeviceOrientationEvent {
  requestPermission?: () => Promise<"granted" | "denied">;
}

function getIOSPermissionRequester(): (() => Promise<"granted" | "denied">) | null {
  if (typeof window === "undefined") return null;
  const ctor = window.DeviceOrientationEvent as unknown as
    | IOSDeviceOrientationEvent
    | undefined;
  return typeof ctor?.requestPermission === "function"
    ? ctor.requestPermission.bind(ctor)
    : null;
}

export function useLeveler(enabled: boolean): {
  reading: LevelerReading;
  requestIOSPermission: () => Promise<void>;
} {
  const [reading, setReading] = useState<LevelerReading>({ kind: "idle" });
  const [iosGranted, setIosGranted] = useState(false);
  const smoothTiltRef = useRef(0);

  const requestIOSPermission = useCallback(async () => {
    const requester = getIOSPermissionRequester();
    if (!requester) {
      setIosGranted(true);
      return;
    }
    try {
      const result = await requester();
      if (result === "granted") {
        setIosGranted(true);
      } else {
        setReading({ kind: "denied" });
      }
    } catch {
      setReading({ kind: "denied" });
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setReading({ kind: "idle" });
      return;
    }

    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setReading({ kind: "unsupported" });
      return;
    }

    const requester = getIOSPermissionRequester();
    if (requester && !iosGranted) {
      setReading({ kind: "needs-ios-permission" });
      return;
    }

    let receivedEvent = false;
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (typeof event.gamma !== "number" || Number.isNaN(event.gamma)) {
        return;
      }
      receivedEvent = true;
      const clamped = Math.max(-45, Math.min(45, event.gamma));
      smoothTiltRef.current = smoothTiltRef.current * 0.72 + clamped * 0.28;
      const rounded = Math.round(smoothTiltRef.current * 10) / 10;
      setReading({
        kind: "active",
        tiltDeg: rounded,
        isLevel: Math.abs(rounded) <= 1.8,
      });
    };

    window.addEventListener("deviceorientation", handleOrientation);
    const fallbackTimer = window.setTimeout(() => {
      if (!receivedEvent) {
        setReading({ kind: "active", tiltDeg: 0, isLevel: true });
      }
    }, 900);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("deviceorientation", handleOrientation);
    };
  }, [enabled, iosGranted]);

  return { reading, requestIOSPermission };
}
