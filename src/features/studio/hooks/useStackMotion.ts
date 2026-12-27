"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { StackPhysics } from "../core/stack/stack-physics";
import { clamp } from "../core/stack/stack-state";

type MotionStatus = "off" | "waiting" | "on" | "unavailable" | "denied";
type PermissionEvent = { requestPermission?: () => Promise<"granted" | "denied"> };

export function useStackMotion(physics: RefObject<StackPhysics | null>) {
  const [status, setStatus] = useState<MotionStatus>("off");
  const permissionToken = useRef(0);
  const lastTilt = useRef<{ beta: number; gamma: number } | null>(null);
  const neutral = useRef<{ beta: number; gamma: number } | null>(null);
  const smooth = useRef({ x: 0, y: 0 });
  const lastShake = useRef(0);
  const active = status === "on" || status === "waiting";

  async function toggle() {
    const token = ++permissionToken.current;
    if (active) {
      setStatus("off");
      physics.current?.setGravity(0, 0);
      return;
    }
    if (!window.isSecureContext || !("DeviceOrientationEvent" in window || "DeviceMotionEvent" in window)) {
      setStatus("unavailable"); return;
    }
    try {
      const orientation = window.DeviceOrientationEvent as unknown as PermissionEvent | undefined;
      const motion = window.DeviceMotionEvent as unknown as PermissionEvent | undefined;
      // Ask both from the initiating gesture before awaiting; iOS needs transient activation.
      const requests = [orientation, motion].flatMap(api => api?.requestPermission ? [api.requestPermission()] : []);
      const decisions = await Promise.all(requests);
      if (token !== permissionToken.current) return;
      if (decisions.includes("denied")) { setStatus("denied"); return; }
      neutral.current = null; lastTilt.current = null; smooth.current = { x: 0, y: 0 };
      setStatus("waiting");
    } catch { if (token === permissionToken.current) setStatus("denied"); }
  }

  useEffect(() => {
    if (!active) return;
    let received = false;
    const markReceived = () => {
      if (!received) { received = true; setStatus("on"); }
    };
    const orient = (event: DeviceOrientationEvent) => {
      if (document.hidden || event.beta === null || event.gamma === null) return;
      markReceived();
      lastTilt.current = { beta: event.beta, gamma: event.gamma };
      neutral.current ??= lastTilt.current;
      const beta = event.beta - neutral.current.beta;
      const gamma = event.gamma - neutral.current.gamma;
      const screenAngle = (window.screen.orientation?.angle ?? (window as Window & { orientation?: number }).orientation ?? 0) * Math.PI / 180;
      const rawX = clamp(gamma / 35, -1, 1), rawY = clamp(beta / 35, -1, 1);
      const x = rawX * Math.cos(screenAngle) + rawY * Math.sin(screenAngle);
      const y = -rawX * Math.sin(screenAngle) + rawY * Math.cos(screenAngle);
      smooth.current.x = smooth.current.x * 0.78 + x * 0.22;
      smooth.current.y = smooth.current.y * 0.78 + y * 0.22;
      physics.current?.setGravity(smooth.current.x, smooth.current.y);
    };
    const motion = (event: DeviceMotionEvent) => {
      if (document.hidden) return;
      const a = event.acceleration;
      if (!a || a.x === null || a.y === null || a.z === null) return;
      markReceived();
      if (Math.hypot(a.x, a.y, a.z) > 14 && performance.now() - lastShake.current > 700) {
        lastShake.current = performance.now();
        physics.current?.shuffle(1.2);
      }
    };
    const timer = window.setTimeout(() => {
      if (!received) setStatus("unavailable");
    }, 2200);
    window.addEventListener("deviceorientation", orient);
    window.addEventListener("devicemotion", motion);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("deviceorientation", orient);
      window.removeEventListener("devicemotion", motion);
      // Use the current engine because resize can rebuild it while sensors are active.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      physics.current?.setGravity(0, 0);
    };
  }, [active, physics]);

  useEffect(() => () => { permissionToken.current++; }, []);

  function calibrate() {
    neutral.current = lastTilt.current;
    smooth.current = { x: 0, y: 0 };
    physics.current?.setGravity(0, 0);
  }

  return { status, toggle, calibrate, active };
}
