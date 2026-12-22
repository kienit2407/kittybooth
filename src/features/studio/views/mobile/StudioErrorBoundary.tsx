"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class StudioErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[StudioErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--kb-surface-studio)] px-6 text-center">
        <KittyMascot expression="oops" size={112} />
        <h2 className="mt-4 text-xl font-black text-[var(--kb-ink-deep)]">
          Buồng chụp vừa gặp trục trặc nhỏ
        </h2>
        <p className="mt-2 max-w-xs text-sm font-bold text-[var(--kb-ink-soft)]">
          Đừng lo, bạn chỉ cần thử tải lại buồng chụp để tiếp tục nhé.
        </p>
        <KittyButton
          variant="primary"
          size="md"
          className="mt-5"
          leftIcon={<RetryActionIcon className="h-4 w-4" />}
          onClick={() => this.setState({ hasError: false })}
        >
          Khởi động lại buồng chụp
        </KittyButton>
      </div>
    );
  }
}
