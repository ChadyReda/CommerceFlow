import type { InferSelectModel, InferInsertModel } from "drizzle-orm";
import type {
  cmsPage as cmsPageTable,
  cmsBlock as cmsBlockTable,
} from "@/db/schema/cms";

export type CmsPage = InferSelectModel<typeof cmsPageTable>;
export type NewCmsPage = InferInsertModel<typeof cmsPageTable>;

export type CmsBlock = InferSelectModel<typeof cmsBlockTable>;
export type NewCmsBlock = InferInsertModel<typeof cmsBlockTable>;

export interface PageWithBlocks extends CmsPage {
  blocks: CmsBlock[];
}

// ── Block Types ───────────────────────────────────────────────────────────

export type CmsBlockType =
  | "hero"
  | "text"
  | "features"
  | "cta"
  | "faq"
  | "contact"
  | "image"
  | "stats"
  | "spacer"
  | "gallery"
  | "collection"
  | "testimonials"
  | "pricing"
  | "team"
  | "logos"
  | "newsletter"
  | "video";

export interface BlockTypeMeta {
  type: CmsBlockType;
  label: string;
  icon: string;
  defaultConfig: Record<string, unknown>;
}

export const CMS_BLOCK_TYPES: BlockTypeMeta[] = [
  {
    type: "hero",
    label: "Hero",
    icon: "Layout",
    defaultConfig: {
      headline: "Welcome",
      subheadline: "Subtitle here",
      ctaText: "Get Started",
      ctaLink: "/",
      layout: "center",
      backgroundImage: "",
      overlay: true,
      height: "full",
    },
  },
  {
    type: "text",
    label: "Text",
    icon: "FileText",
    defaultConfig: { content: "<p>Write your content here...</p>" },
  },
  {
    type: "features",
    label: "Features",
    icon: "Grid3X3",
    defaultConfig: {
      title: "Features",
      subtitle: "What we offer",
      columns: 3,
      items: [
        { icon: "Star", title: "Feature 1", description: "Description here" },
        { icon: "Star", title: "Feature 2", description: "Description here" },
        { icon: "Star", title: "Feature 3", description: "Description here" },
      ],
    },
  },
  {
    type: "cta",
    label: "Call to Action",
    icon: "Pointer",
    defaultConfig: {
      headline: "Ready to start?",
      description: "Join us today.",
      buttonText: "Get Started",
      buttonLink: "/",
      variant: "primary",
    },
  },
  {
    type: "faq",
    label: "FAQ",
    icon: "HelpCircle",
    defaultConfig: {
      title: "Frequently Asked Questions",
      items: [
        { question: "Question 1?", answer: "Answer here" },
        { question: "Question 2?", answer: "Answer here" },
      ],
    },
  },
  {
    type: "contact",
    label: "Contact",
    icon: "Mail",
    defaultConfig: {
      title: "Get in Touch",
      description: "We'd love to hear from you",
      email: "hello@example.com",
      phone: "+1 555-0000",
    },
  },
  {
    type: "image",
    label: "Image",
    icon: "Image",
    defaultConfig: { src: "", alt: "Image", caption: "" },
  },
  {
    type: "stats",
    label: "Stats",
    icon: "BarChart3",
    defaultConfig: {
      items: [
        { value: "100+", label: "Clients" },
        { value: "500+", label: "Projects" },
        { value: "99%", label: "Satisfaction" },
      ],
    },
  },
  {
    type: "spacer",
    label: "Spacer",
    icon: "Minus",
    defaultConfig: { height: 48 },
  },
  {
    type: "gallery",
    label: "Gallery",
    icon: "Images",
    defaultConfig: { images: [{ src: "", alt: "Image", caption: "" }] },
  },
  {
    type: "collection",
    label: "Collection",
    icon: "ShoppingBag",
    defaultConfig: {
      title: "Featured Collection",
      collectionSlug: "",
      limit: 4,
    },
  },
  {
    type: "testimonials",
    label: "Testimonials",
    icon: "MessageCircle",
    defaultConfig: {
      title: "What our customers say",
      items: [
        { author: "Jane Doe", role: "Customer", content: "Great product!" },
      ],
    },
  },
  {
    type: "pricing",
    label: "Pricing",
    icon: "CreditCard",
    defaultConfig: {
      title: "Pricing Plans",
      subtitle: "Choose the plan that fits your needs",
      plans: [
        {
          name: "Starter",
          price: "$9",
          period: "/month",
          description: "Perfect for getting started",
          features: ["Feature 1", "Feature 2", "Feature 3"],
          ctaText: "Get Started",
          ctaLink: "/",
          highlighted: false,
        },
        {
          name: "Professional",
          price: "$29",
          period: "/month",
          description: "Best for growing businesses",
          features: ["Feature 1", "Feature 2", "Feature 3", "Feature 4"],
          ctaText: "Get Started",
          ctaLink: "/",
          highlighted: true,
        },
        {
          name: "Enterprise",
          price: "$99",
          period: "/month",
          description: "For large organizations",
          features: ["Feature 1", "Feature 2", "Feature 3", "Feature 4", "Feature 5"],
          ctaText: "Contact Us",
          ctaLink: "/",
          highlighted: false,
        },
      ],
    },
  },
  {
    type: "team",
    label: "Team",
    icon: "Users",
    defaultConfig: {
      title: "Meet Our Team",
      subtitle: "The people behind the product",
      members: [
        {
          name: "John Doe",
          role: "CEO & Founder",
          bio: "Building the future of ecommerce",
          image: "",
        },
        {
          name: "Jane Smith",
          role: "CTO",
          bio: "Engineering excellence",
          image: "",
        },
      ],
    },
  },
  {
    type: "logos",
    label: "Logo Cloud",
    icon: "Building2",
    defaultConfig: {
      title: "Trusted by leading companies",
      logos: [
        { src: "", name: "Company 1" },
        { src: "", name: "Company 2" },
        { src: "", name: "Company 3" },
        { src: "", name: "Company 4" },
        { src: "", name: "Company 5" },
        { src: "", name: "Company 6" },
      ],
    },
  },
  {
    type: "newsletter",
    label: "Newsletter",
    icon: "Mail",
    defaultConfig: {
      title: "Stay in the loop",
      subtitle: "Subscribe to our newsletter for updates",
      placeholder: "your@email.com",
      buttonText: "Subscribe",
      background: "light",
    },
  },
  {
    type: "video",
    label: "Video",
    icon: "Video",
    defaultConfig: {
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      caption: "",
      autoplay: false,
    },
  },
];

export const CMS_BLOCK_TYPE_MAP = Object.fromEntries(
  CMS_BLOCK_TYPES.map((m) => [m.type, m]),
) as Record<CmsBlockType, BlockTypeMeta>;
