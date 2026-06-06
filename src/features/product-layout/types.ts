export type BlockType =
  | "gallery"
  | "priceCard"
  | "description"
  | "specifications"
  | "reviews"
  | "faq"
  | "downloads"
  | "productOptions";

export const BLOCK_TYPE_META: Record<
  BlockType,
  { label: string; icon: string; description: string }
> = {
  gallery: {
    label: "Gallery",
    icon: "Image",
    description: "Product image gallery with thumbnails",
  },
  priceCard: {
    label: "Price Card",
    icon: "DollarSign",
    description: "Price, compare-at price, and add-to-cart button",
  },
  description: {
    label: "Description",
    icon: "FileText",
    description: "Full product description",
  },
  specifications: {
    label: "Specifications",
    icon: "ListChecks",
    description: "Product specs from custom fields",
  },
  reviews: {
    label: "Reviews",
    icon: "MessageSquare",
    description: "Customer reviews and ratings",
  },
  faq: {
    label: "FAQ",
    icon: "HelpCircle",
    description: "Frequently asked questions",
  },
  downloads: {
    label: "Downloads",
    icon: "Download",
    description: "Product documents and files",
  },
  productOptions: {
    label: "Product Options",
    icon: "Settings2",
    description: "Customer-facing product options like color, size, etc.",
  },
};

export type GalleryConfig = {
  layout?: "grid" | "carousel";
  thumbnailPosition?: "left" | "bottom";
  showZoom?: boolean;
};

export type PriceCardConfig = {
  showCompareAt?: boolean;
  showBadge?: boolean;
  badgeText?: string;
  showQuantity?: boolean;
  showAddToCart?: boolean;
};

export type DescriptionConfig = {
  truncateLength?: number;
  showFullByDefault?: boolean;
};

export type SpecificationsConfig = {
  columns?: number;
  showEmpty?: boolean;
  fields?: string[];
};

export type ReviewsConfig = {
  allowNew?: boolean;
  sortOrder?: "newest" | "oldest" | "highest" | "lowest";
  itemsPerPage?: number;
};

export type FAQConfig = {
  accordion?: boolean;
  items?: { question: string; answer: string }[];
};

export type DownloadsConfig = {
  showDescription?: boolean;
  sortBy?: "name" | "date";
  items?: { name: string; description?: string; url?: string }[];
};

export type ProductOptionsConfig = {
  fields: {
    slug: string;
    label: string;
    inputType: "select" | "radio" | "checkbox";
    required: boolean;
  }[];
  showAddToCart?: boolean;
};

export type BlockConfig =
  | GalleryConfig
  | PriceCardConfig
  | DescriptionConfig
  | SpecificationsConfig
  | ReviewsConfig
  | FAQConfig
  | DownloadsConfig
  | ProductOptionsConfig;

export interface LayoutBlockRow {
  id: string;
  layoutId: string;
  blockType: BlockType;
  config: BlockConfig;
  ordinal: number;
}

export interface ProductLayoutRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isDefault: boolean;
}

export interface LayoutWithBlocks extends ProductLayoutRow {
  blocks: LayoutBlockRow[];
}
