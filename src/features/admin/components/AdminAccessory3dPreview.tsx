"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { fetchAssetArrayBuffer, loadCorsSafeImage } from "@/features/studio/core/face-ar-assets";
import {
  applyAdminTransform,
  getOverlay25dAnchor,
} from "@/features/studio/core/face-3d-helpers";
import type {
  AccessoryTransformConfig,
  FaceAccessoryRenderMode,
  FaceAccessoryZone,
} from "@/features/studio/core/face-ar-types";

interface AdminAccessory3dPreviewProps {
  assetUrl: string | null;
  localFile?: File | null;
  renderMode: FaceAccessoryRenderMode;
  zone: FaceAccessoryZone;
  transformConfig: AccessoryTransformConfig;
}

const ANGLES = [-32, 0, 32] as const;

export function AdminAccessory3dPreview({
  assetUrl,
  localFile,
  renderMode,
  zone,
  transformConfig,
}: AdminAccessory3dPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [angle, setAngle] = useState<number>(0);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const angleGroupId = useId();
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || (!assetUrl && !localFile)) {
      setStatus("idle");
      return;
    }

    let cancelled = false;
    let disposeFn: (() => void) | null = null;
    setStatus("loading");

    void (async () => {
      try {
        const [THREE, { RoomEnvironment }, { GLTFLoader }] = await Promise.all([
          import("three"),
          import("three/examples/jsm/environments/RoomEnvironment.js"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
        ]);
        if (cancelled) return;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
        });
        renderer.setSize(320, 260, false);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();

        const scene = new THREE.Scene();
        scene.environment = envTex;
        scene.background = new THREE.Color(0xf6efe3);

        const key = new THREE.DirectionalLight(0xfff7ec, 1.2);
        key.position.set(12, 18, 28);
        const fill = new THREE.DirectionalLight(0xf6eefc, 0.65);
        fill.position.set(-16, 8, 18);
        scene.add(key, fill, new THREE.AmbientLight(0xfff9f3, 0.45));

        const camera = new THREE.PerspectiveCamera(45, 320 / 260, 1, 200);
        camera.position.set(0, 2, 46);
        camera.lookAt(0, 1.5, 0);

        const rig = new THREE.Group();
        rig.rotation.y = THREE.MathUtils.degToRad(angle);
        scene.add(rig);

        const headMat = new THREE.MeshStandardMaterial({
          color: 0xe6d3c2,
          roughness: 0.62,
        });
        const head = new THREE.Mesh(new THREE.SphereGeometry(8.2, 32, 24), headMat);
        head.scale.set(0.95, 1.18, 1.0);
        head.position.set(0, 2.2, -3.5);
        const neck = new THREE.Mesh(
          new THREE.CylinderGeometry(3.4, 4.0, 9, 20),
          headMat,
        );
        neck.position.set(0, -8.5, -4.2);
        rig.add(head, neck);

        const mount = new THREE.Group();
        rig.add(mount);

        if (renderMode === "glb_3d") {
          const buf = localFile
            ? await localFile.arrayBuffer()
            : await fetchAssetArrayBuffer(assetUrl!);
          if (cancelled) return;
          const loader = new GLTFLoader();
          const gltf = await new Promise<{ scene: import("three").Group }>((res, rej) =>
            loader.parse(buf, "", res, rej),
          );
          const wrap = new THREE.Group();
          wrap.add(gltf.scene);
          applyAdminTransform(THREE, wrap, transformConfig);
          mount.add(wrap);
        } else {
          const objectUrl = localFile ? URL.createObjectURL(localFile) : assetUrl!;
          const img = await loadCorsSafeImage(objectUrl);
          if (localFile) URL.revokeObjectURL(objectUrl);
          if (cancelled) return;
          const tex = new THREE.Texture(img);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.needsUpdate = true;
          const anchor = getOverlay25dAnchor(zone);
          const ratio = img.height / Math.max(1, img.width);
          const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(anchor.width, anchor.width * ratio),
            new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              side: THREE.DoubleSide,
            }),
          );
          plane.position.set(0, anchor.y, anchor.z);
          const wrap = new THREE.Group();
          wrap.add(plane);
          applyAdminTransform(THREE, wrap, transformConfig);
          mount.add(wrap);
        }

        renderer.render(scene, camera);
        setStatus("ready");
        disposeFn = () => {
          renderer.dispose();
        };
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      disposeFn?.();
    };
  }, [assetUrl, localFile, renderMode, zone, transformConfig, angle]);

  return (
    <div className="flex flex-col items-center gap-2 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
      <div className="relative overflow-hidden rounded-[12px] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]">
        <canvas ref={canvasRef} width={320} height={260} className="block h-[210px] w-[260px]" />
        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--kb-paper)]/80 text-xs font-extrabold text-[var(--kb-ink-soft)]">
            Đang dựng 3D...
          </div>
        )}
        {status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--kb-paper)]/90 px-4 text-center text-xs font-extrabold text-[var(--kb-danger-edge)]">
            Không thể hiển thị xem trước tệp này
          </div>
        )}
      </div>

      <LayoutGroup id={angleGroupId}>
        <div className="flex items-center gap-1 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-1">
          {ANGLES.map((deg) => {
            const active = angle === deg;
            return (
              <button
                key={deg}
                type="button"
                onClick={() => setAngle(deg)}
                className={`relative min-h-8 cursor-pointer whitespace-nowrap rounded-[var(--kb-radius-pill)] px-3 text-xs font-extrabold transition-colors ${
                  active
                    ? "text-[var(--kb-strawberry-fg)]"
                    : "text-[var(--kb-ink-deep)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`${angleGroupId}-pill`}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", bounce: 0.2, duration: 0.34 }
                    }
                    className="absolute inset-0 rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)]"
                  />
                )}
                <span className="relative z-[1]">
                  {deg === 0 ? "Thẳng 0°" : deg < 0 ? "Trái -32°" : "Phải +32°"}
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}
