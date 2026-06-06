import { requirePermission } from "@/features/permissions/lib/guard";
import { listPages } from "@/features/cms/data";
import { PageList } from "@/features/cms/components/page-list";

export default async function CmsListPage() {
  await requirePermission("product:read");
  const pages = await listPages();

  return <PageList pages={pages} />;
}
