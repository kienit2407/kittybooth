"use client";

import { useEffect, useRef, useState } from "react";
import {
  compressBackdrop, readCustomBackdrop, readStackBackdrop, writeCustomBackdrop,
  writeStackBackdrop, type StackBackdrop,
} from "../core/stack/stack-state";

export function useStackBackdrop() {
  const [backdrop, setBackdrop] = useState<StackBackdrop>(readStackBackdrop);
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const urlRef = useRef<string | null>(null);
  const operation = useRef(0);

  function setPreviewBlob(blob: Blob) {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(blob);
    setUrl(urlRef.current);
  }

  useEffect(() => {
    const token = ++operation.current;
    if (readStackBackdrop() === "custom") setLoading(true);
    void readCustomBackdrop().then(blob => {
      if (operation.current !== token) return;
      if (blob) setPreviewBlob(blob);
      else if (readStackBackdrop() === "custom") setBackdrop("cork");
    }).catch(() => {
      if (operation.current !== token) return;
      if (readStackBackdrop() === "custom") {
        setError("Không đọc được nền đã lưu. Chọn ảnh nền lại nhé.");
        setBackdrop("cork");
      }
    }).finally(() => { if (operation.current === token) setLoading(false); });
    return () => {
      // Invalidate every pending decode, including one initiated after mounting.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      operation.current++;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  function choose(next: StackBackdrop) {
    if (next === "custom" && !url) return;
    setError("");
    setBackdrop(next);
    try { writeStackBackdrop(next); }
    catch { setError("Trình duyệt không cho lưu cài đặt. Nền vẫn hiển thị trong phiên này."); }
  }

  async function upload(file: File) {
    if (loading) return;
    setLoading(true); setError("");
    const token = ++operation.current;
    try {
      const blob = await compressBackdrop(file);
      if (operation.current !== token) return;
      setPreviewBlob(blob);
      setBackdrop("custom");
      try { await writeCustomBackdrop(blob); writeStackBackdrop("custom"); }
      catch { if (operation.current === token) setError("Bộ nhớ hết chỗ hoặc bị chặn. Nền này chỉ dùng trong phiên hiện tại."); }
    } catch (err) {
      if (operation.current === token) setError(err instanceof Error ? err.message : "Không mở được ảnh nền.");
    } finally { if (operation.current === token) setLoading(false); }
  }

  return { backdrop, url, loading, error, choose, upload };
}
