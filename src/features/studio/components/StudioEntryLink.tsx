import type { ComponentPropsWithoutRef } from "react";

// A fresh document navigation avoids stalled Studio chunks on the existing
// landing connection. Studio itself stays a static, CDN-served route.
export function StudioEntryLink(props: ComponentPropsWithoutRef<"a">) {
  return <a {...props} />;
}
