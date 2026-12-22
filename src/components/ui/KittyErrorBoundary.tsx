"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
}

export class KittyErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[KittyErrorBoundary]", error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60dvh] w-full flex-col items-center justify-center bg-[var(--kb-paper)] px-6 text-center">
          <KittyMascot expression="oops" size={112} />
          <h1 className="mt-4 text-xl font-black text-[var(--kb-ink-deep)]">
            {this.props.fallbackTitle ?? "Trang vừa gặp trục trặc nhỏ"}
          </h1>
          <p className="mt-1.5 max-w-xs text-sm font-bold text-[var(--kb-ink-soft)]">
            Đừng lo nhé, ảnh của bạn vẫn an toàn. Bấm thử lại để tiếp tục ngay.
          </p>
          <KittyButton
            variant="primary"
            size="md"
            className="mt-5"
            leftIcon={<RetryActionIcon className="h-4 w-4" />}
            onClick={() => this.setState({ hasError: false })}
          >
            Thử lại ngay
          </KittyButton>
        </div>
      );
    }

    return this.props.children;
  }
}
