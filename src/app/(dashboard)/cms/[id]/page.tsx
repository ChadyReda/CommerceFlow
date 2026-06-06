import { notFound } from "next/navigation";
import { requirePermission } from "@/features/permissions/lib/guard";
import { getPageWithBlocks } from "@/features/cms/data";
import { PageBuilder } from "@/features/cms/components/page-builder";

import { listCollections } from "@/features/collections/data";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function CmsBuilderPage({ params }: Props) {
  await requirePermission("product:read");
  const { id } = await params;
  const page = await getPageWithBlocks(id);

  if (!page) {
    notFound();
  }

  const collectionsData = await listCollections();
  const collections = collectionsData.map((c) => ({
    value: c.slug,
    label: c.name,
  }));

  return <PageBuilder page={page} blocks={page.blocks} collections={collections} />;
}
