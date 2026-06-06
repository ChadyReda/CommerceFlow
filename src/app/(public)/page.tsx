import { getPublishedPage } from "@/features/cms/data";
import { BlockRenderer } from "@/features/cms/components/block-renderer";
import { notFound } from "next/navigation";

export default async function HomePage() {
  const page = await getPublishedPage("home");

  if (!page) {
    notFound();
  }

  return (
    <>
      {page.blocks.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </>
  );
}
