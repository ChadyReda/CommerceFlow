import type { CmsBlock } from "../types";
import { listStoreProducts } from "@/features/storefront/data";
import Link from "next/link";
import { NewsletterForm } from "./newsletter-form";
import { ProductCard } from "@/features/storefront/components/product-card";
import { Check } from "lucide-react";

interface BlockRendererProps {
  block: CmsBlock;
}

function HeroBlock({ config }: { config: Record<string, unknown> }) {
  const headline = (config.headline as string) ?? "";
  const subheadline = (config.subheadline as string) ?? "";
  const ctaText = (config.ctaText as string) ?? "";
  const ctaLink = (config.ctaLink as string) ?? "/";
  const layout = (config.layout as string) ?? "center";
  const backgroundImage = (config.backgroundImage as string) ?? "";
  const overlay = (config.overlay as boolean) ?? true;
  const height = (config.height as string) ?? "full";

  const justify =
    layout === "left"
      ? "items-start text-left"
      : layout === "right"
        ? "items-end text-right"
        : "items-center text-center";

  const minHeight =
    height === "full"
      ? "min-h-screen"
      : height === "large"
        ? "min-h-[70vh]"
        : "min-h-[50vh]";

  const sectionStyle: Record<string, string> = {};
  if (backgroundImage) {
    sectionStyle["backgroundImage"] = `url(${backgroundImage})`;
    sectionStyle["backgroundSize"] = "cover";
    sectionStyle["backgroundPosition"] = "center";
  }

  return (
    <section
      className={`relative flex ${minHeight} items-center justify-center ${backgroundImage ? "" : "bg-gradient-to-br from-primary/5 to-primary/10"}`}
      style={Object.keys(sectionStyle).length ? sectionStyle : undefined}
    >
      {backgroundImage && overlay ? (
        <div className="absolute inset-0 bg-black/50" />
      ) : null}
      <div
        className={`relative z-10 mx-auto flex max-w-4xl flex-col px-4 ${justify} ${backgroundImage ? "text-white" : ""}`}
      >
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          {headline}
        </h1>
        {subheadline ? (
          <p className={`mt-4 max-w-2xl text-lg sm:text-xl ${backgroundImage ? "text-white/80" : "text-muted-foreground"}`}>
            {subheadline}
          </p>
        ) : null}
        {ctaText ? (
          <a
            href={ctaLink}
            className={`mt-8 inline-flex h-12 items-center rounded-md px-8 text-sm font-medium shadow transition-colors hover:opacity-90 ${
              backgroundImage
                ? "bg-white text-foreground"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {ctaText}
          </a>
        ) : null}
      </div>
    </section>
  );
}

function TextBlock({ config }: { config: Record<string, unknown> }) {
  const content = (config.content as string) ?? "";

  return (
    <section className="py-12">
      <div
        className="mx-auto max-w-3xl px-4 text-muted-foreground [&_a]:text-primary [&_a]:underline [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </section>
  );
}

function FeaturesBlock({ config }: { config: Record<string, unknown> }) {
  const title = (config.title as string) ?? "";
  const subtitle = (config.subtitle as string) ?? "";
  const items = (config.items as { icon?: string; title?: string; description?: string }[]) ?? [];
  const columns = (config.columns as number) ?? 3;
  const gridCols = `md:grid-cols-${Math.min(columns, 4)}`;

  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-4">
        {title ? (
          <h2 className="text-center text-3xl font-bold">{title}</h2>
        ) : null}
        {subtitle ? (
          <p className="mt-2 text-center text-muted-foreground">{subtitle}</p>
        ) : null}
        <div className={`mt-10 grid gap-8 sm:grid-cols-2 ${gridCols}`}>
          {items.map((item, i) => (
            <div key={i} className="rounded-lg border p-6">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaBlock({ config }: { config: Record<string, unknown> }) {
  const headline = (config.headline as string) ?? "";
  const description = (config.description as string) ?? "";
  const buttonText = (config.buttonText as string) ?? "";
  const buttonLink = (config.buttonLink as string) ?? "/";

  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-3xl font-bold">{headline}</h2>
        {description ? (
          <p className="mt-3 text-primary-foreground/80">{description}</p>
        ) : null}
        <a
          href={buttonLink}
          className="mt-6 inline-flex h-11 items-center rounded-md bg-background px-8 text-sm font-medium text-foreground shadow transition-colors hover:bg-accent"
        >
          {buttonText}
        </a>
      </div>
    </section>
  );
}

function FaqBlock({ config }: { config: Record<string, unknown> }) {
  const title = (config.title as string) ?? "";
  const items = (config.items as { question: string; answer: string }[]) ?? [];

  return (
    <section className="py-16">
      <div className="mx-auto max-w-3xl px-4">
        {title ? <h2 className="mb-8 text-center text-3xl font-bold">{title}</h2> : null}
        <div className="space-y-4">
          {items.map((item, i) => (
            <details key={i} className="group rounded-lg border">
              <summary className="flex cursor-pointer items-center justify-between px-4 py-3 font-medium">
                {item.question}
                <span className="transition-transform group-open:rotate-180">
                  ▼
                </span>
              </summary>
              <div className="border-t px-4 py-3 text-sm text-muted-foreground">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactBlock({ config }: { config: Record<string, unknown> }) {
  const title = (config.title as string) ?? "";
  const description = (config.description as string) ?? "";
  const email = (config.email as string) ?? "";
  const phone = (config.phone as string) ?? "";

  return (
    <section className="py-16">
      <div className="mx-auto max-w-xl px-4 text-center">
        {title ? <h2 className="text-3xl font-bold">{title}</h2> : null}
        {description ? (
          <p className="mt-2 text-muted-foreground">{description}</p>
        ) : null}
        <div className="mt-8 space-y-3">
          {email ? (
            <p>
              <span className="font-medium">Email:</span>{" "}
              <a href={`mailto:${email}`} className="text-primary hover:underline">
                {email}
              </a>
            </p>
          ) : null}
          {phone ? (
            <p>
              <span className="font-medium">Phone:</span> {phone}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function ImageBlock({ config }: { config: Record<string, unknown> }) {
  const src = (config.src as string) ?? "";
  const alt = (config.alt as string) ?? "";
  const caption = (config.caption as string) ?? "";

  if (!src) {
    return (
      <section className="py-8">
        <div className="mx-auto flex max-w-3xl items-center justify-center rounded-lg border border-dashed p-12 text-muted-foreground">
          No image selected
        </div>
      </section>
    );
  }

  return (
    <section className="py-8">
      <div className="mx-auto max-w-3xl px-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="w-full rounded-lg" />
        {caption ? (
          <p className="mt-2 text-center text-sm text-muted-foreground">
            {caption}
          </p>
        ) : null}
      </div>
    </section>
  );
}

function StatsBlock({ config }: { config: Record<string, unknown> }) {
  const items = (config.items as { value: string; label: string }[]) ?? [];

  return (
    <section className="bg-muted py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          {items.map((item, i) => (
            <div key={i} className="text-center">
              <p className="text-3xl font-bold text-primary">{item.value}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SpacerBlock({ config }: { config: Record<string, unknown> }) {
  const height = (config.height as number) ?? 48;
  return <div style={{ height }} />;
}

function GalleryBlock({ config }: { config: Record<string, unknown> }) {
  const images = (config.images as { src: string; alt: string; caption?: string }[]) ?? [];

  return (
    <section className="py-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {images.map((img, i) => (
            <div key={i} className="overflow-hidden rounded-lg border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} className="h-48 w-full object-cover" />
              {img.caption ? (
                <p className="p-2 text-center text-xs text-muted-foreground">
                  {img.caption}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function CollectionBlock({ config }: { config: Record<string, unknown> }) {
  const title = (config.title as string) ?? "Featured Collection";
  const collectionSlug = (config.collectionSlug as string) ?? "";
  const limit = (config.limit as number) ?? 4;

  const products = collectionSlug ? await listStoreProducts({ collectionSlug }) : [];
  const displayProducts = products.slice(0, limit);

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4">
        {title ? (
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
            {collectionSlug ? (
              <Link
                href={`/shop?collection=${collectionSlug}`}
                className="text-sm font-medium text-primary hover:underline"
              >
                View all &rarr;
              </Link>
            ) : null}
          </div>
        ) : null}
        
        {displayProducts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-lg border border-dashed py-12 text-sm text-muted-foreground">
            No products found in this collection.
          </div>
        )}
      </div>
    </section>
  );
}

function TestimonialsBlock({ config }: { config: Record<string, unknown> }) {
  const title = (config.title as string) ?? "Testimonials";
  const items = (config.items as { author: string; role: string; content: string }[]) ?? [];

  return (
    <section className="bg-muted py-16">
      <div className="mx-auto max-w-7xl px-4">
        {title ? <h2 className="mb-12 text-center text-3xl font-bold">{title}</h2> : null}
        <div className="grid gap-8 md:grid-cols-3">
          {items.map((item, i) => (
            <div key={i} className="flex flex-col justify-between rounded-xl border bg-background p-6 shadow-sm">
              <p className="text-muted-foreground">"{item.content}"</p>
              <div className="mt-6">
                <p className="font-semibold">{item.author}</p>
                <p className="text-sm text-muted-foreground">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingBlock({ config }: { config: Record<string, unknown> }) {
  const title = (config.title as string) ?? "";
  const subtitle = (config.subtitle as string) ?? "";
  const plans = (config.plans as {
    name: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    ctaText: string;
    ctaLink: string;
    highlighted: boolean;
  }[]) ?? [];

  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-4">
        {title ? <h2 className="text-center text-3xl font-bold">{title}</h2> : null}
        {subtitle ? (
          <p className="mt-2 text-center text-muted-foreground">{subtitle}</p>
        ) : null}
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={`relative flex flex-col rounded-xl border p-6 shadow-sm ${
                plan.highlighted
                  ? "border-primary ring-2 ring-primary"
                  : ""
              }`}
            >
              {plan.highlighted ? (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-primary-foreground">
                  Popular
                </span>
              ) : null}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold">{plan.price}</span>
                {plan.period ? (
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                ) : null}
              </div>
              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((feat, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <a
                href={plan.ctaLink}
                className={`mt-8 flex h-10 items-center justify-center rounded-md text-sm font-medium transition-colors ${
                  plan.highlighted
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "border border-input bg-background hover:bg-accent"
                }`}
              >
                {plan.ctaText}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamBlock({ config }: { config: Record<string, unknown> }) {
  const title = (config.title as string) ?? "";
  const subtitle = (config.subtitle as string) ?? "";
  const members = (config.members as {
    name: string;
    role: string;
    bio: string;
    image: string;
  }[]) ?? [];

  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-4">
        {title ? <h2 className="text-center text-3xl font-bold">{title}</h2> : null}
        {subtitle ? (
          <p className="mt-2 text-center text-muted-foreground">{subtitle}</p>
        ) : null}
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((member, i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <div className="flex size-24 items-center justify-center rounded-full bg-muted text-2xl font-bold text-muted-foreground">
                {member.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={member.image} alt={member.name} className="size-full rounded-full object-cover" />
                ) : (
                  member.name.charAt(0)
                )}
              </div>
              <h3 className="mt-4 font-semibold">{member.name}</h3>
              <p className="text-sm text-muted-foreground">{member.role}</p>
              {member.bio ? (
                <p className="mt-2 text-xs text-muted-foreground">{member.bio}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LogosBlock({ config }: { config: Record<string, unknown> }) {
  const title = (config.title as string) ?? "";
  const logos = (config.logos as { src: string; name: string }[]) ?? [];

  return (
    <section className="border-y py-12">
      <div className="mx-auto max-w-6xl px-4">
        {title ? (
          <p className="mb-8 text-center text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {title}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center justify-center gap-8 opacity-60">
          {logos.map((logo, i) => (
            <div key={i} className="flex items-center justify-center">
              {logo.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo.src} alt={logo.name} className="h-8 object-contain" />
              ) : (
                <span className="text-sm font-semibold text-muted-foreground">
                  {logo.name}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function NewsletterBlock({ config }: { config: Record<string, unknown> }) {
  const title = (config.title as string) ?? "";
  const subtitle = (config.subtitle as string) ?? "";
  const placeholder = (config.placeholder as string) ?? "";
  const buttonText = (config.buttonText as string) ?? "";
  const background = (config.background as string) ?? "light";

  return (
    <section
      className={`py-16 ${
        background === "dark"
          ? "bg-primary text-primary-foreground"
          : background === "muted"
            ? "bg-muted"
            : ""
      }`}
    >
      <div className="mx-auto max-w-xl px-4 text-center">
        {title ? <h2 className="text-2xl font-bold">{title}</h2> : null}
        {subtitle ? (
          <p
            className={`mt-2 text-sm ${
              background === "dark" ? "text-primary-foreground/80" : "text-muted-foreground"
            }`}
          >
            {subtitle}
          </p>
        ) : null}
        <NewsletterForm placeholder={placeholder} buttonText={buttonText} background={background} />
      </div>
    </section>
  );
}

function VideoBlock({ config }: { config: Record<string, unknown> }) {
  const url = (config.url as string) ?? "";
  const caption = (config.caption as string) ?? "";
  const autoplay = (config.autoplay as boolean) ?? false;

  function getEmbedUrl(src: string): string | null {
    const ytMatch = src.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/,
    );
    if (ytMatch) {
      const params = autoplay ? "?autoplay=1" : "";
      return `https://www.youtube.com/embed/${ytMatch[1]}${params}`;
    }
    const vimeoMatch = src.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      const params = autoplay ? "?autoplay=1" : "";
      return `https://player.vimeo.com/video/${vimeoMatch[1]}${params}`;
    }
    return null;
  }

  const embedUrl = getEmbedUrl(url);

  if (!embedUrl) {
    return (
      <section className="py-8">
        <div className="mx-auto flex max-w-3xl items-center justify-center rounded-lg border border-dashed p-12 text-sm text-muted-foreground">
          Enter a YouTube or Vimeo URL to embed
        </div>
      </section>
    );
  }

  return (
    <section className="py-8">
      <div className="mx-auto max-w-3xl px-4">
        <div className="relative aspect-video overflow-hidden rounded-lg shadow-sm">
          <iframe
            src={embedUrl}
            title={caption || "Embedded video"}
            className="size-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        {caption ? (
          <p className="mt-2 text-center text-sm text-muted-foreground">
            {caption}
          </p>
        ) : null}
      </div>
    </section>
  );
}

const RENDERERS: Record<string, (props: { config: Record<string, unknown> }) => React.ReactNode | Promise<React.ReactNode>> = {
  hero: HeroBlock,
  text: TextBlock,
  features: FeaturesBlock,
  cta: CtaBlock,
  faq: FaqBlock,
  contact: ContactBlock,
  image: ImageBlock,
  stats: StatsBlock,
  spacer: SpacerBlock,
  gallery: GalleryBlock,
  collection: CollectionBlock,
  testimonials: TestimonialsBlock,
  pricing: PricingBlock,
  team: TeamBlock,
  logos: LogosBlock,
  newsletter: NewsletterBlock,
  video: VideoBlock,
};

export async function BlockRenderer({ block }: BlockRendererProps) {
  const Renderer = RENDERERS[block.blockType];
  if (!Renderer) {
    return (
      <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
        Unknown block type: {block.blockType}
      </div>
    );
  }

  return <Renderer config={block.config as Record<string, unknown>} />;
}
