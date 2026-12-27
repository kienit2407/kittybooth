export const CAMERA_SOURCE_KEY = "kittybooth.camera.source.v1";

export interface CameraSource { readonly deviceId: string; readonly label: string; }
export interface CameraPreference { readonly deviceId: string; readonly label: string; }

export function listVideoSources(devices: readonly Pick<MediaDeviceInfo, "kind" | "deviceId" | "label">[]): CameraSource[] {
  const seen = new Set<string>();
  return devices.flatMap(device => {
    if (device.kind !== "videoinput" || !device.deviceId || seen.has(device.deviceId)) return [];
    seen.add(device.deviceId);
    return [{ deviceId: device.deviceId, label: device.label }];
  });
}

// null means the enumeration failed/unavailable; [] is a real empty result.
export async function enumerateCameraSources(): Promise<CameraSource[] | null> {
  try {
    if (!navigator.mediaDevices?.enumerateDevices) return null;
    return listVideoSources(await navigator.mediaDevices.enumerateDevices());
  } catch { return null; }
}

export function readCameraPreference(): CameraPreference | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(CAMERA_SOURCE_KEY) ?? "null");
    if (value && typeof value === "object" && "deviceId" in value && "label" in value &&
      typeof value.deviceId === "string" && value.deviceId && typeof value.label === "string") {
      return { deviceId: value.deviceId, label: value.label };
    }
  } catch { /* private mode */ }
  return null;
}

export function writeCameraPreference(value: CameraPreference | null): boolean {
  try {
    if (value) localStorage.setItem(CAMERA_SOURCE_KEY, JSON.stringify(value));
    else localStorage.removeItem(CAMERA_SOURCE_KEY);
    return true;
  } catch { return false; }
}

/** A permission reset may rotate device IDs. Only an exact, unambiguous saved label may repair it.
 * An unavailable/ambiguous label deliberately keeps the original ID so exact capture rejects.
 */
export function resolveCameraPreference(preference: CameraPreference, sources: readonly CameraSource[] | null): CameraPreference {
  if (!sources || sources.some(s => s.deviceId === preference.deviceId)) return preference;
  if (!preference.label) return preference;
  const matches = sources.filter(s => s.label && s.label === preference.label);
  return matches.length === 1 ? matches[0]! : preference;
}

export function cameraSourceLabel(source: CameraSource, index: number) {
  return source.label || `Camera ${index + 1} (tên sẽ hiện khi cấp quyền)`;
}
