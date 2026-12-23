"use client";

import { kittyToast } from "@/components/ui/KittyToast";
import { useEditorStore } from "../../hooks/useEditorStore";

export function deleteEditorLayerWithUndo(
  layerKind: "text" | "sticker",
  id: string,
): void {
  const state = useEditorStore.getState();
  if (layerKind === "text") {
    const target = state.textLayers.find((l) => l.id === id);
    if (!target) return;
    state.removeTextLayer(id);
    kittyToast.info({
      id: `undo-del-${id}`,
      title: "Đã xóa lớp chữ",
      duration: 5000,
      action: {
        label: "Hoàn tác",
        onClick: () => {
          useEditorStore.setState((prev) => ({
            textLayers: prev.textLayers.some((l) => l.id === target.id)
              ? prev.textLayers
              : [...prev.textLayers, target],
            selectedTarget: { kind: "text", id: target.id },
          }));
        },
      },
    });
    return;
  }

  const target = state.stickerLayers.find((l) => l.id === id);
  if (!target) return;
  state.removeStickerLayer(id);
  kittyToast.info({
    id: `undo-del-${id}`,
    title: `Đã xóa nhãn dán "${target.name}"`,
    duration: 5000,
    action: {
      label: "Hoàn tác",
      onClick: () => {
        useEditorStore.setState((prev) => ({
          stickerLayers: prev.stickerLayers.some((l) => l.id === target.id)
            ? prev.stickerLayers
            : [...prev.stickerLayers, target],
          selectedTarget: { kind: "sticker", id: target.id },
        }));
      },
    },
  });
}
