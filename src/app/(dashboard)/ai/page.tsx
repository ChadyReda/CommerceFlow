import { requirePermission } from "@/features/permissions/lib/guard";
import { AiTools } from "@/features/ai/components/ai-tools";

export default async function AiToolsPage() {
  await requirePermission("product:read");
  return <AiTools />;
}
