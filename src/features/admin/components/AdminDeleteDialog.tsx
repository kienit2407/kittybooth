"use client";

import type { ReactNode } from "react";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyDialog } from "@/components/ui/KittyDialog";

interface AdminDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  loading: boolean;
  onConfirm: () => void;
  children: ReactNode;
}

export function AdminDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  loading,
  onConfirm,
  children,
}: AdminDeleteDialogProps) {
  return (
    <KittyDialog
      open={open}
      onOpenChange={(next) => {
        if (!loading) onOpenChange(next);
      }}
      title={title}
      description={description}
      footer={
        <>
          <KittyButton
            variant="neutral"
            size="sm"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            Huỷ
          </KittyButton>
          <KittyButton
            variant="danger"
            size="sm"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </KittyButton>
        </>
      }
    >
      {children}
    </KittyDialog>
  );
}
