"use client";

import { useCallback, useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SkeletonImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "onLoad" | "onError"> & {
  src: string;
};

/** The existing ratio-sized, relative parent owns the geometry; only the image fades in. */
function ImageState({ src, className, ...props }: SkeletonImageProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const attach = useCallback((image: HTMLImageElement | null) => {
    // Cached images may already be complete by the time React attaches the handler.
    if (image?.complete && image.naturalWidth > 0) setStatus("ready");
    else if (image?.complete && image.currentSrc) setStatus("error");
  }, []);

  return (
    <>
      {status === "loading" && (
        <span aria-hidden="true" data-image-skeleton className="kb-skeleton pointer-events-none absolute inset-0 rounded-[inherit]" />
      )}
      {status === "error" && (
        <span aria-hidden="true" data-image-error className="pointer-events-none absolute inset-0 grid place-items-center p-1 text-center text-[10px] font-bold text-[var(--kb-ink-soft)]">
          Ảnh chưa tải được
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...props}
        ref={attach}
        src={src}
        decoding={props.decoding ?? "async"}
        onLoad={() => setStatus("ready")}
        onError={() => setStatus("error")}
        className={cn(className, "transition-[opacity,transform] duration-200 motion-reduce:transition-none", status === "ready" ? "opacity-100" : "opacity-0")}
      />
    </>
  );
}

export function SkeletonImage(props: SkeletonImageProps) {
  return <ImageState key={props.src} {...props} />;
}
