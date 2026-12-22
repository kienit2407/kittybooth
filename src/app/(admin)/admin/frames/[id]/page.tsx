import { notFound, redirect } from "next/navigation";
import { positiveIntIdSchema } from "@/features/admin/core/schemas";
import { SlotEditorHost } from "@/features/admin/slot-editor/SlotEditorHost";
import { getServerAdminSession } from "@/lib/auth/admin-guard";

export const metadata = {
  title: "Chỉnh sửa Slot Khung ảnh",
};

interface AdminFrameEditorPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminFrameEditorPage({
  params,
}: AdminFrameEditorPageProps) {
  const { id } = await params;
  const session = await getServerAdminSession();
  if (!session) {
    redirect(`/admin/login?returnUrl=${encodeURIComponent(`/admin/frames/${id}`)}`);
  }

  const parsed = positiveIntIdSchema.safeParse(id);
  if (!parsed.success) {
    notFound();
  }

  return <SlotEditorHost frameId={parsed.data} />;
}
