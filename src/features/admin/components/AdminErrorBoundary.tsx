"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";

interface AdminErrorBoundaryProps {
  sectionName: string;
  children: ReactNode;
}

interface AdminErrorBoundaryState {
  hasError: boolean;
}

export class AdminErrorBoundary extends Component<
  AdminErrorBoundaryProps,
  AdminErrorBoundaryState
> {
  state: AdminErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AdminErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[AdminErrorBoundary:${this.props.sectionName}]`, error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-danger)]/35 bg-[var(--kb-surface-card)] px-6 py-10 text-center shadow-[var(--kb-shadow-soft)]"
        >
          <KittyMascot expression="oops" size={88} />
          <h3 className="mt-3 text-lg font-black text-[var(--kb-ink-deep)]">
            Khu vực {this.props.sectionName} gặp sự cố hiển thị
          </h3>
          <p className="mt-1 max-w-md text-sm font-semibold text-[var(--kb-ink-soft)]">
            Dữ liệu trên máy chủ vẫn an toàn. Hãy thử tải lại khu vực này để tiếp
            tục làm việc.
          </p>
          <div className="mt-4">
            <KittyButton
              size="sm"
              variant="butter"
              leftIcon={<RetryActionIcon className="h-4 w-4" />}
              onClick={this.handleReset}
            >
              Thử lại khu vực này
            </KittyButton>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
