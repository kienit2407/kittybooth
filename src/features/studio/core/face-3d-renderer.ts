"use client";

import type * as ThreeNS from "three";
import { fetchAssetArrayBuffer, loadCorsSafeImage } from "./face-ar-assets";
import type { FaceAccessoryItem } from "./face-ar-types";
import {
  applyAdminTransform,
  buildTrianglesFromConnections,
  computeHeadFitMetrics,
  getOverlay25dAnchor,
  MEDIAPIPE_VFOV_DEG,
  orientTrianglesOutward,
} from "./face-3d-helpers";
import {
  getFaceMeshTesselation,
  type DetectedFaceData,
} from "./face-landmarker";

interface FaceRigSlot {
  root: ThreeNS.Group;
  propMount: ThreeNS.Group;
  surfMount: ThreeNS.Group;
  faceGeo: ThreeNS.BufferGeometry;
  surfGeo: ThreeNS.BufferGeometry;
  skullMesh: ThreeNS.Mesh;
  localPositions: Float32Array;
  surfPositions: Float32Array;
  canonicalUvs: Float32Array;
  indexed: boolean;
  mountedKey: string;
  smoothInit: boolean;
  smoothPos: ThreeNS.Vector3;
  smoothQuat: ThreeNS.Quaternion;
  smoothScale: ThreeNS.Vector3;
  smoothPropOffset: ThreeNS.Vector3;
  smoothPropScale: number;
  smoothSkullPos: ThreeNS.Vector3;
  smoothSkullScale: ThreeNS.Vector3;
}

function adaptiveAlpha(delta: number, lowThresh: number, highThresh: number, minA: number, maxA: number): number {
  if (delta <= lowThresh) return minA;
  if (delta >= highThresh) return maxA;
  const t = (delta - lowThresh) / (highThresh - lowThresh);
  return minA + (maxA - minA) * t * t;
}

export class Face3dAccessoryRenderer {
  private THREE: typeof ThreeNS | null = null;
  private renderer: ThreeNS.WebGLRenderer | null = null;
  private scene: ThreeNS.Scene | null = null;
  private camera: ThreeNS.PerspectiveCamera | null = null;
  private occluderMat: ThreeNS.MeshBasicMaterial | null = null;
  private skullGeo: ThreeNS.SphereGeometry | null = null;
  private rigs: FaceRigSlot[] = [];

  private glbCache = new Map<string, Promise<ThreeNS.Group>>();
  private resolvedGlbs = new Map<string, ThreeNS.Group>();
  private texCache = new Map<string, Promise<ThreeNS.Texture>>();
  private resolvedTex = new Map<string, ThreeNS.Texture>();
  private surfMatCache = new Map<string, ThreeNS.MeshBasicMaterial>();
  private planeGeoCache = new Map<string, ThreeNS.PlaneGeometry>();
  private planeMatCache = new Map<string, ThreeNS.MeshBasicMaterial>();
  private initPromise: Promise<void> | null = null;
  private disposed = false;

  get canvas(): HTMLCanvasElement | null {
    return this.renderer?.domElement ?? null;
  }

  async ensureInitialized(): Promise<void> {
    if (this.renderer || this.disposed) return;
    if (!this.initPromise) {
      this.initPromise = this.initInternal();
    }
    return this.initPromise;
  }

  private async initInternal(): Promise<void> {
    const [THREE, { RoomEnvironment }] = await Promise.all([
      import("three"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
    ]);
    if (this.disposed) return;

    this.THREE = THREE;
    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const scene = new THREE.Scene();
    scene.environment = envTex;

    const keyLight = new THREE.DirectionalLight(0xfff7ec, 1.18);
    keyLight.position.set(12, 18, 28);
    const fillLight = new THREE.DirectionalLight(0xf6eefc, 0.62);
    fillLight.position.set(-16, 8, 18);
    const rimLight = new THREE.DirectionalLight(0xffe9d6, 0.55);
    rimLight.position.set(0, 14, -20);
    const ambLight = new THREE.AmbientLight(0xfff9f3, 0.42);
    scene.add(keyLight, fillLight, rimLight, ambLight);

    const camera = new THREE.PerspectiveCamera(MEDIAPIPE_VFOV_DEG, 1, 1, 500);
    camera.position.set(0, 0, 0);
    camera.lookAt(0, 0, -1);

    this.occluderMat = new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: true,
      side: THREE.FrontSide,
    });
    this.skullGeo = new THREE.SphereGeometry(1, 28, 22);
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
  }

  private getOrCreateRig(index: number): FaceRigSlot {
    while (this.rigs.length <= index) {
      const THREE = this.THREE!;
      const root = new THREE.Group();
      const localPositions = new Float32Array(468 * 3);
      const surfPositions = new Float32Array(468 * 3);
      const canonicalUvs = new Float32Array(468 * 2);

      const faceGeo = new THREE.BufferGeometry();
      faceGeo.setAttribute("position", new THREE.BufferAttribute(localPositions, 3));

      const surfGeo = new THREE.BufferGeometry();
      surfGeo.setAttribute("position", new THREE.BufferAttribute(surfPositions, 3));
      surfGeo.setAttribute("uv", new THREE.BufferAttribute(canonicalUvs, 2));

      const faceDepthMesh = new THREE.Mesh(faceGeo, this.occluderMat!);
      faceDepthMesh.renderOrder = -10;
      const skullMesh = new THREE.Mesh(this.skullGeo!, this.occluderMat!);
      skullMesh.renderOrder = -10;

      const propMount = new THREE.Group();
      const surfMount = new THREE.Group();
      root.add(faceDepthMesh, skullMesh, propMount, surfMount);
      this.scene!.add(root);

      this.rigs.push({
        root,
        propMount,
        surfMount,
        faceGeo,
        surfGeo,
        skullMesh,
        localPositions,
        surfPositions,
        canonicalUvs,
        indexed: false,
        mountedKey: "",
        smoothInit: false,
        smoothPos: new THREE.Vector3(),
        smoothQuat: new THREE.Quaternion(),
        smoothScale: new THREE.Vector3(1, 1, 1),
        smoothPropOffset: new THREE.Vector3(),
        smoothPropScale: 1,
        smoothSkullPos: new THREE.Vector3(),
        smoothSkullScale: new THREE.Vector3(1, 1, 1),
      });
    }
    return this.rigs[index]!;
  }

  preloadAccessory(item: FaceAccessoryItem): Promise<void> {
    if (item.renderMode === "glb_3d") {
      return this.loadGlb(item.assetUrl).then(() => undefined);
    }
    return this.loadTexture(item.assetUrl).then(() => undefined);
  }

  private loadGlb(url: string): Promise<ThreeNS.Group> {
    const existing = this.glbCache.get(url);
    if (existing) return existing;

    const promise = (async () => {
      await this.ensureInitialized();
      const [{ GLTFLoader }, buffer] = await Promise.all([
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        fetchAssetArrayBuffer(url),
      ]);
      const loader = new GLTFLoader();
      const gltf = await new Promise<{ scene: ThreeNS.Group }>((res, rej) => {
        loader.parse(buffer, "", res, rej);
      });
      this.resolvedGlbs.set(url, gltf.scene);
      return gltf.scene;
    })().catch((err) => {
      this.glbCache.delete(url);
      throw err;
    });

    this.glbCache.set(url, promise);
    return promise;
  }

  private loadTexture(url: string): Promise<ThreeNS.Texture> {
    const existing = this.texCache.get(url);
    if (existing) return existing;

    const promise = (async () => {
      await this.ensureInitialized();
      const THREE = this.THREE!;
      const img = await loadCorsSafeImage(url);
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      this.resolvedTex.set(url, tex);
      return tex;
    })().catch((err) => {
      this.texCache.delete(url);
      throw err;
    });

    this.texCache.set(url, promise);
    return promise;
  }

  render(
    width: number,
    height: number,
    faces: readonly DetectedFaceData[],
    accessories: readonly FaceAccessoryItem[],
    smooth = false,
  ): HTMLCanvasElement | null {
    if (this.disposed || !this.renderer || !this.scene || !this.camera || !this.THREE) {
      return null;
    }
    if (width <= 0 || height <= 0 || faces.length === 0 || accessories.length === 0) {
      return null;
    }

    const THREE = this.THREE;
    const aspect = width / height;
    const el = this.renderer.domElement;
    if (el.width !== width || el.height !== height) {
      this.renderer.setSize(width, height, false);
    }
    if (Math.abs(this.camera.aspect - aspect) > 0.001) {
      this.camera.aspect = aspect;
      this.camera.updateProjectionMatrix();
    }

    for (const acc of accessories) {
      if (acc.renderMode === "glb_3d" && !this.resolvedGlbs.has(acc.assetUrl)) {
        void this.loadGlb(acc.assetUrl).catch(() => {});
      } else if (acc.renderMode !== "glb_3d" && !this.resolvedTex.has(acc.assetUrl)) {
        void this.loadTexture(acc.assetUrl).catch(() => {});
      }
    }

    const tess = getFaceMeshTesselation();
    const rawTris = tess.length > 0 ? buildTrianglesFromConnections(tess) : [];

    for (let i = faces.length; i < this.rigs.length; i += 1) {
      this.rigs[i]!.root.visible = false;
      this.rigs[i]!.smoothInit = false;
    }

    for (let f = 0; f < faces.length; f += 1) {
      const face = faces[f]!;
      if (!face.matrix || face.landmarks.length < 468) continue;

      const rig = this.getOrCreateRig(f);
      rig.root.visible = true;

      const fit = computeHeadFitMetrics(
        THREE,
        face.landmarks,
        face.matrix,
        aspect,
        rig.localPositions,
        rig.canonicalUvs,
      );

      if (!rig.indexed && rawTris.length > 0) {
        const oriented = orientTrianglesOutward(THREE, rawTris, rig.localPositions);
        rig.faceGeo.setIndex(oriented);
        rig.surfGeo.setIndex(oriented);
        rig.indexed = true;
      }

      const facePosAttr = rig.faceGeo.attributes.position;
      if (facePosAttr) facePosAttr.needsUpdate = true;
      rig.faceGeo.computeVertexNormals();

      const normals = rig.faceGeo.attributes.normal?.array;
      if (normals) {
        for (let i = 0; i < 468; i += 1) {
          rig.surfPositions[i * 3] = rig.localPositions[i * 3]! + normals[i * 3]! * 0.12;
          rig.surfPositions[i * 3 + 1] = rig.localPositions[i * 3 + 1]! + normals[i * 3 + 1]! * 0.12;
          rig.surfPositions[i * 3 + 2] = rig.localPositions[i * 3 + 2]! + normals[i * 3 + 2]! * 0.12;
        }
        const surfPosAttr = rig.surfGeo.attributes.position;
        const surfUvAttr = rig.surfGeo.attributes.uv;
        if (surfPosAttr) surfPosAttr.needsUpdate = true;
        if (surfUvAttr) surfUvAttr.needsUpdate = true;
        rig.surfGeo.computeVertexNormals();
      }

      if (!smooth || !rig.smoothInit) {
        rig.smoothPos.copy(fit.headPos);
        rig.smoothQuat.copy(fit.headQuat);
        rig.smoothScale.copy(fit.headScale);
        rig.smoothPropOffset.copy(fit.propOffset);
        rig.smoothPropScale = fit.propScale;
        rig.smoothSkullPos.copy(fit.skullPos);
        rig.smoothSkullScale.copy(fit.skullScale);
        rig.smoothInit = true;
      } else {
        const dPos = rig.smoothPos.distanceTo(fit.headPos);
        if (dPos > 0.04) {
          const aPos = adaptiveAlpha(dPos, 0.25, 2.6, 0.14, 0.72);
          rig.smoothPos.lerp(fit.headPos, aPos);
        }
        const dAng = rig.smoothQuat.angleTo(fit.headQuat);
        if (dAng > 0.004) {
          const aRot = adaptiveAlpha(dAng, 0.025, 0.24, 0.15, 0.74);
          rig.smoothQuat.slerp(fit.headQuat, aRot);
        }
        rig.smoothScale.lerp(fit.headScale, 0.14);
        rig.smoothPropOffset.lerp(fit.propOffset, 0.16);
        rig.smoothPropScale += (fit.propScale - rig.smoothPropScale) * 0.12;
        rig.smoothSkullPos.lerp(fit.skullPos, 0.14);
        rig.smoothSkullScale.lerp(fit.skullScale, 0.14);
      }

      rig.skullMesh.position.copy(rig.smoothSkullPos);
      rig.skullMesh.scale.copy(rig.smoothSkullScale);

      rig.root.position.copy(rig.smoothPos);
      rig.root.quaternion.copy(rig.smoothQuat);
      rig.root.scale.copy(rig.smoothScale);

      rig.propMount.position.copy(rig.smoothPropOffset);
      rig.propMount.scale.setScalar(rig.smoothPropScale);

      const mountKey = accessories
        .map((a) => {
          const ready =
            a.renderMode === "glb_3d"
              ? this.resolvedGlbs.has(a.assetUrl)
              : this.resolvedTex.has(a.assetUrl);
          const t = a.transformConfig;
          return `${a.slug}:${ready ? 1 : 0}:${t.scale},${t.offsetX},${t.offsetY},${t.offsetZ},${t.rotX},${t.rotY},${t.rotZ}`;
        })
        .join("|");

      if (rig.mountedKey !== mountKey) {
        rig.mountedKey = mountKey;
        rig.propMount.clear();
        rig.surfMount.clear();

        for (const acc of accessories) {
          if (acc.renderMode === "glb_3d") {
            const base = this.resolvedGlbs.get(acc.assetUrl);
            if (!base) continue;
            const wrap = new THREE.Group();
            wrap.add(base.clone(true));
            applyAdminTransform(THREE, wrap, acc.transformConfig);
            rig.propMount.add(wrap);
          } else if (acc.renderMode === "face_mesh") {
            const tex = this.resolvedTex.get(acc.assetUrl);
            if (!tex) continue;
            let mat = this.surfMatCache.get(acc.assetUrl);
            if (!mat) {
              mat = new THREE.MeshBasicMaterial({
                map: tex,
                transparent: true,
                depthTest: true,
                depthWrite: false,
                side: THREE.FrontSide,
              });
              this.surfMatCache.set(acc.assetUrl, mat);
            }
            const mesh = new THREE.Mesh(rig.surfGeo, mat);
            mesh.renderOrder = 5;
            rig.surfMount.add(mesh);
          } else if (acc.renderMode === "overlay_25d") {
            const tex = this.resolvedTex.get(acc.assetUrl);
            if (!tex) continue;
            const anchor = getOverlay25dAnchor(acc.zone);
            let geo = this.planeGeoCache.get(acc.assetUrl);
            if (!geo) {
              const img = tex.image as { width?: number; height?: number } | undefined;
              const ratio = img?.width && img?.height ? img.height / img.width : 1;
              geo = new THREE.PlaneGeometry(anchor.width, anchor.width * ratio);
              this.planeGeoCache.set(acc.assetUrl, geo);
            }
            let mat = this.planeMatCache.get(acc.assetUrl);
            if (!mat) {
              mat = new THREE.MeshBasicMaterial({
                map: tex,
                transparent: true,
                depthTest: true,
                depthWrite: false,
                side: THREE.DoubleSide,
              });
              this.planeMatCache.set(acc.assetUrl, mat);
            }
            const plane = new THREE.Mesh(geo, mat);
            plane.position.set(0, anchor.y, anchor.z);
            const wrap = new THREE.Group();
            wrap.add(plane);
            applyAdminTransform(THREE, wrap, acc.transformConfig);
            rig.propMount.add(wrap);
          }
        }
      }
    }

    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    return el;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const tex of this.resolvedTex.values()) tex.dispose();
    for (const mat of this.surfMatCache.values()) mat.dispose();
    for (const mat of this.planeMatCache.values()) mat.dispose();
    for (const geo of this.planeGeoCache.values()) geo.dispose();
    this.resolvedTex.clear();
    this.surfMatCache.clear();
    this.planeMatCache.clear();
    this.planeGeoCache.clear();
    this.texCache.clear();
    this.resolvedGlbs.clear();
    this.glbCache.clear();
    this.occluderMat?.dispose();
    this.skullGeo?.dispose();
    this.renderer?.dispose();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
  }
}
