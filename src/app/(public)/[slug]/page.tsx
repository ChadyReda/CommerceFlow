import { notFound, redirect } from "next/navigation";
import { getPublishedPage } from "@/features/cms/data";
import { BlockRenderer } from "@/features/cms/components/block-renderer";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function CmsPageRoute({ params }: Props) {
  const { slug } = await params;

  if (slug === "home") {
    redirect("/");
  }

  const page = await getPublishedPage(slug);

  if (!page) {
    notFound();
  }

  return (
    <>
      {page.title ? (
        <div className="border-b py-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">{page.title}</h1>
          {page.description ? (
            <p className="mt-2 text-muted-foreground">{page.description}</p>
          ) : null}
        </div>
      ) : null}
      {page.blocks.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </>
  );
}
