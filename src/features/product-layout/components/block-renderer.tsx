import type { LayoutBlockRow } from "../types";
import { GalleryBlock } from "./blocks/gallery";
import { PriceCardBlock } from "./blocks/price-card";
import { DescriptionBlock } from "./blocks/description";
import { SpecificationsBlock } from "./blocks/specifications";
import { ReviewsBlock } from "./blocks/reviews";
import { FAQBlock } from "./blocks/faq";
import { DownloadsBlock } from "./blocks/downloads";
import { ProductOptionsBlock } from "./blocks/product-options";
import type { FieldMeta } from "@/features/form-designer/types";

interface BlockRendererProps {
  block: LayoutBlockRow;
  product: {
    id: string;
    name: string;
    description: string | null;
    price: string;
    compareAtPrice: string | null;
    images?: string[];
    customFields: Record<string, unknown>;
  };
  typeFields?: FieldMeta[];
  hasRequiredOptions?: boolean;
}

export function BlockRenderer({
  block,
  product,
  typeFields = [],
  hasRequiredOptions = false,
}: BlockRendererProps) {
  switch (block.blockType) {
    case "gallery":
      return (
        <div className="not-prose">
          <GalleryBlock
            images={product.images}
            config={block.config as Parameters<typeof GalleryBlock>[0]["config"]}
          />
        </div>
      );

    case "priceCard":
      return (
        <div className="not-prose">
          <PriceCardBlock
            name={product.name}
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            productId={product.id}
            hasRequiredOptions={hasRequiredOptions}
            config={block.config as Parameters<typeof PriceCardBlock>[0]["config"]}
          />
        </div>
      );

    case "description":
      return (
        <div className="not-prose">
          <DescriptionBlock
            description={product.description}
            config={block.config as Parameters<typeof DescriptionBlock>[0]["config"]}
          />
        </div>
      );

    case "specifications":
      return (
        <div className="not-prose">
          <SpecificationsBlock
            customFields={product.customFields}
            typeFields={typeFields}
            config={block.config as Parameters<typeof SpecificationsBlock>[0]["config"]}
          />
        </div>
      );

    case "reviews":
      return (
        <div className="not-prose">
          <ReviewsBlock
            productId={product.id}
            config={block.config as Parameters<typeof ReviewsBlock>[0]["config"]}
          />
        </div>
      );

    case "faq":
      return (
        <div className="not-prose">
          <FAQBlock
            config={block.config as Parameters<typeof FAQBlock>[0]["config"]}
          />
        </div>
      );

    case "downloads":
      return (
        <div className="not-prose">
          <DownloadsBlock
            config={block.config as Parameters<typeof DownloadsBlock>[0]["config"]}
          />
        </div>
      );

    case "productOptions":
      return (
        <div className="not-prose">
          <ProductOptionsBlock
            productId={product.id}
            customFields={product.customFields}
            typeFields={typeFields}
            config={block.config as Parameters<typeof ProductOptionsBlock>[0]["config"]}
          />
        </div>
      );

    default:
      return null;
  }
}
