"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  enumerateCameraSources, readCameraPreference, resolveCameraPreference,
  writeCameraPreference, type CameraPreference, type CameraSource,
} from "../core/camera-source";

export function useCameraSources() {
  const [sources, setSources] = useState<CameraSource[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [listError, setListError] = useState(false);
  const [preference, setPreference] = useState<CameraPreference | null>(readCameraPreference);
  const [active, setActive] = useState<CameraPreference | null>(null);
  const [storageError, setStorageError] = useState(false);
  const preferenceRef = useRef(preference);
  const sourcesRef = useRef<CameraSource[]>([]);
  const activeRef = useRef<CameraPreference | null>(null);
  const mounted = useRef(false);
  const refreshSequence = useRef(0);

  const refresh = useCallback(async () => {
    const seq = ++refreshSequence.current;
    const result = await enumerateCameraSources();
    if (mounted.current && seq === refreshSequence.current) {
      setLoaded(true);
      setListError(result === null);
      if (result) { sourcesRef.current = result; setSources(result); }
    }
    return result;
  }, []);

  const choose = useCallback((next: CameraPreference | null, persist = false) => {
    preferenceRef.current = next;
    setPreference(next);
    if (persist) setStorageError(!writeCameraPreference(next));
  }, []);

  const connected = useCallback((next: CameraPreference | null) => {
    activeRef.current = next;
    setActive(next);
  }, []);

  const resolve = useCallback(async (): Promise<CameraPreference | null> => {
    if (!preferenceRef.current) return null;
    const pref = preferenceRef.current;
    const list = await enumerateCameraSources();
    return resolveCameraPreference(pref, list);
  }, []);

  useEffect(() => {
    mounted.current = true;
    void refresh();
    return () => {
      mounted.current = false;
      // Invalidate any enumeration, including a later hotplug refresh.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      refreshSequence.current++;
    };
  }, [refresh]);

  return { sources, loaded, listError, preference, active, storageError, preferenceRef, sourcesRef, activeRef, refresh, choose, connected, resolve };
}
