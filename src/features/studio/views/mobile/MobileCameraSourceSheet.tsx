"use client";

import { KittySheet } from "@/components/ui/KittySheet";
import { CameraSourcePanel } from "../../components/capture/CameraSourcePanel";
import type { UseCameraCaptureResult } from "../../hooks/useCameraCapture";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  camera: UseCameraCaptureResult;
  locked: boolean;
}

export function MobileCameraSourceSheet({ open, onOpenChange, camera, locked }: Props) {
  return <KittySheet open={open} onOpenChange={onOpenChange} title="Chọn nguồn camera"
    snapPoints={[0.48, 0.80]}>
    <CameraSourcePanel compact camera={camera} locked={locked} onClose={() => onOpenChange(false)} />
  </KittySheet>;
}
