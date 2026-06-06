"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  GripVertical,
  Plus,
  X,
  Settings2,
  ChevronUp,
  ChevronDown,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { addBlock, removeBlock, reorderBlock, updateBlockConfig, updatePage } from "../actions";
import {
  CMS_BLOCK_TYPES,
  type CmsBlockType,
  type CmsBlock,
  type CmsPage,
} from "../types";

interface PageBuilderProps {
  page: CmsPage;
  blocks: CmsBlock[];
  collections?: { value: string; label: string }[];
}

export function PageBuilder({ page, blocks, collections = [] }: PageBuilderProps) {
  const router = useRouter();
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [configOpen, setConfigOpen] = useState<string | null>(null);
  const [configForm, setConfigForm] = useState<Record<string, unknown>>({});
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  const sorted = [...blocks].sort((a, b) => a.ordinal - b.ordinal);

  async function handleAddBlock(blockType: CmsBlockType) {
    await addBlock(page.id, blockType);
    setAdding(false);
    router.refresh();
  }

  async function handleRemove(blockId: string) {
    if (!confirm("Remove this block?")) return;
    await removeBlock(blockId);
    router.refresh();
  }

  async function handleMove(blockId: string, direction: -1 | 1) {
    const idx = sorted.findIndex((b) => b.id === blockId);
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const block = sorted[idx];
    const target = sorted[targetIdx];
    await reorderBlock(block.id, target.ordinal);
    await reorderBlock(target.id, block.ordinal);
    router.refresh();
  }

  function openConfig(block: CmsBlock) {
    setConfigForm(structuredClone(block.config as Record<string, unknown>));
    setConfigOpen(block.id);
  }

  async function handleConfigSave(blockId: string) {
    await updateBlockConfig(blockId, configForm);
    setConfigOpen(null);
    router.refresh();
  }

  function handleDragStart(e: React.DragEvent, idx: number) {
    setDragIndex(idx);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(idx));
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  async function handleDrop(e: React.DragEvent, toIdx: number) {
    e.preventDefault();
    const fromIdx = Number(e.dataTransfer.getData("text/plain"));
    if (isNaN(fromIdx) || fromIdx === toIdx) return;
    const block = sorted[fromIdx];
    const target = sorted[toIdx];
    await reorderBlock(block.id, target.ordinal);
    await reorderBlock(target.id, block.ordinal);
    setDragIndex(null);
    router.refresh();
  }

  async function handleSave(data: { title?: string; slug?: string; description?: string; metaTitle?: string; metaDescription?: string; status?: "draft" | "published" }) {
    setSaving(true);
    await updatePage(page.id, data);
    setSaving(false);
    router.refresh();
  }

  const blockConfigRenderers: Record<string, React.ReactNode> = {
    hero: <HeroConfig form={configForm} onChange={setConfigForm} />,
    text: <TextConfig form={configForm} onChange={setConfigForm} />,
    features: <FeaturesConfig form={configForm} onChange={setConfigForm} />,
    cta: <CtaConfig form={configForm} onChange={setConfigForm} />,
    faq: <FaqConfig form={configForm} onChange={setConfigForm} />,
    contact: <ContactConfig form={configForm} onChange={setConfigForm} />,
    image: <ImageConfig form={configForm} onChange={setConfigForm} />,
    stats: <StatsConfig form={configForm} onChange={setConfigForm} />,
    spacer: <SpacerConfig form={configForm} onChange={setConfigForm} />,
    gallery: <GalleryConfig form={configForm} onChange={setConfigForm} />,
    collection: <CollectionConfig form={configForm} onChange={setConfigForm} collections={collections} />,
    testimonials: <TestimonialsConfig form={configForm} onChange={setConfigForm} />,
    pricing: <PricingConfig form={configForm} onChange={setConfigForm} />,
    team: <TeamConfig form={configForm} onChange={setConfigForm} />,
    logos: <LogosConfig form={configForm} onChange={setConfigForm} />,
    newsletter: <NewsletterConfig form={configForm} onChange={setConfigForm} />,
    video: <VideoConfig form={configForm} onChange={setConfigForm} />,
  };

  const editingBlock = sorted.find((b) => b.id === configOpen);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/cms">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              {page.title}
            </h1>
            <Badge variant={page.status === "published" ? "default" : "secondary"}>
              {page.status}
            </Badge>
            <span className="font-mono text-sm text-muted-foreground">
              /{page.slug}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          {page.status === "published" ? (
            <Button variant="outline" size="sm" asChild>
              <a href={`/${page.slug}`} target="_blank" rel="noreferrer">
                <Eye className="mr-1 size-3" />
                View
              </a>
            </Button>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              handleSave({
                status: page.status === "published" ? "draft" : "published",
              })
            }
            disabled={saving}
          >
            {page.status === "published" ? (
              <>
                <EyeOff className="mr-1 size-3" />
                Unpublish
              </>
            ) : (
              <>
                <Eye className="mr-1 size-3" />
                Publish
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Blocks</h2>
              <Dialog open={adding} onOpenChange={setAdding}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="mr-1 size-3" />
                    Add Block
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Block</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-2 overflow-y-auto max-h-[60vh] pr-1">
                    {CMS_BLOCK_TYPES.map((meta) => (
                      <button
                        key={meta.type}
                        type="button"
                        className="flex items-center gap-3 rounded-md border p-3 text-left text-sm transition-colors hover:bg-accent"
                        onClick={() => handleAddBlock(meta.type)}
                      >
                        <span className="font-medium">{meta.label}</span>
                      </button>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {sorted.length === 0 ? (
              <div className="flex items-center justify-center rounded-lg border border-dashed py-12 text-sm text-muted-foreground">
                No blocks yet. Click &quot;Add Block&quot; to start building.
              </div>
            ) : (
              <div className="space-y-2">
                {sorted.map((block, idx) => {
                  const meta = CMS_BLOCK_TYPES.find(
                    (m) => m.type === block.blockType,
                  );
                  return (
                    <div
                      key={block.id}
                      className="flex items-center gap-2 rounded-md border bg-card p-3"
                      draggable
                      onDragStart={(e) => handleDragStart(e, idx)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, idx)}
                    >
                      <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground" />
                      <div className="flex-1">
                        <span className="text-sm font-medium">
                          {meta?.label ?? block.blockType}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          disabled={idx === 0}
                          onClick={() => handleMove(block.id, -1)}
                        >
                          <ChevronUp className="size-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          disabled={idx === sorted.length - 1}
                          onClick={() => handleMove(block.id, 1)}
                        >
                          <ChevronDown className="size-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          onClick={() => openConfig(block)}
                        >
                          <Settings2 className="size-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-destructive"
                          onClick={() => handleRemove(block.id)}
                        >
                          <X className="size-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-lg border p-4">
            <h2 className="mb-4 font-semibold">Page Settings</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="pg-title">Title</Label>
                <Input
                  id="pg-title"
                  defaultValue={page.title}
                  onBlur={(e) => handleSave({ title: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="pg-slug">Slug</Label>
                <Input
                  id="pg-slug"
                  defaultValue={page.slug}
                  onBlur={(e) => handleSave({ slug: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="pg-desc">Description</Label>
                <Textarea
                  id="pg-desc"
                  defaultValue={page.description ?? ""}
                  onBlur={(e) => handleSave({ description: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="pg-mt">Meta Title</Label>
                <Input
                  id="pg-mt"
                  defaultValue={page.metaTitle ?? ""}
                  onBlur={(e) => handleSave({ metaTitle: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="pg-md">Meta Description</Label>
                <Input
                  id="pg-md"
                  defaultValue={page.metaDescription ?? ""}
                  onBlur={(e) => handleSave({ metaDescription: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          {configOpen && editingBlock ? (
            <div className="rounded-lg border p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">
                  {CMS_BLOCK_TYPES.find((m) => m.type === editingBlock.blockType)
                    ?.label ?? editingBlock.blockType}{" "}
                  Config
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={() => setConfigOpen(null)}
                >
                  <X className="size-3" />
                </Button>
              </div>
              <div className="space-y-4">
                {blockConfigRenderers[editingBlock.blockType] ?? (
                  <p className="text-sm text-muted-foreground">
                    No config for this block type.
                  </p>
                )}
                <Button
                  size="sm"
                  className="w-full"
                  onClick={() => handleConfigSave(editingBlock.id)}
                >
                  Save
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              Select a block to edit its configuration
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Inline Config Editors ─────────────────────────────────────────────────

function StringField({
  label,
  field,
  form,
  onChange,
}: {
  label: string;
  field: string;
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input
        value={(form[field] as string) ?? ""}
        onChange={(e) => onChange({ ...form, [field]: e.target.value })}
      />
    </div>
  );
}

function NumberField({
  label,
  field,
  form,
  onChange,
}: {
  label: string;
  field: string;
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input
        type="number"
        value={(form[field] as number) ?? 0}
        onChange={(e) =>
          onChange({ ...form, [field]: parseInt(e.target.value, 10) })
        }
      />
    </div>
  );
}

function TextareaField({
  label,
  field,
  form,
  onChange,
}: {
  label: string;
  field: string;
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Textarea
        value={(form[field] as string) ?? ""}
        onChange={(e) => onChange({ ...form, [field]: e.target.value })}
      />
    </div>
  );
}

function SelectField({
  label,
  field,
  options,
  form,
  onChange,
}: {
  label: string;
  field: string;
  options: { value: string; label: string }[];
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <select
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
        value={(form[field] as string) ?? ""}
        onChange={(e) => onChange({ ...form, [field]: e.target.value })}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function HeroConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <>
      <StringField label="Headline" field="headline" form={form} onChange={onChange} />
      <StringField label="Subheadline" field="subheadline" form={form} onChange={onChange} />
      <StringField label="CTA Text" field="ctaText" form={form} onChange={onChange} />
      <StringField label="CTA Link" field="ctaLink" form={form} onChange={onChange} />
      <SelectField
        label="Layout"
        field="layout"
        options={[
          { value: "left", label: "Left" },
          { value: "center", label: "Center" },
          { value: "right", label: "Right" },
        ]}
        form={form}
        onChange={onChange}
      />
      <StringField label="Background Image URL" field="backgroundImage" form={form} onChange={onChange} />
      <SelectField
        label="Dark Overlay"
        field="overlay"
        options={[
          { value: "true", label: "Yes" },
          { value: "false", label: "No" },
        ]}
        form={{ ...form, overlay: String(form.overlay ?? true) }}
        onChange={(v) => onChange({ ...form, overlay: v.overlay === "true" })}
      />
      <SelectField
        label="Height"
        field="height"
        options={[
          { value: "full", label: "Full Screen" },
          { value: "large", label: "Large (70vh)" },
          { value: "medium", label: "Medium (50vh)" },
        ]}
        form={form}
        onChange={onChange}
      />
    </>
  );
}

function TextConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <TextareaField label="Content (HTML)" field="content" form={form} onChange={onChange} />
  );
}

function FeaturesConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const items = (form.items as { title: string; description: string }[]) ?? [];

  function setItems(newItems: { title: string; description: string }[]) {
    onChange({ ...form, items: newItems });
  }

  return (
    <>
      <StringField label="Title" field="title" form={form} onChange={onChange} />
      <StringField label="Subtitle" field="subtitle" form={form} onChange={onChange} />
      <NumberField label="Columns" field="columns" form={form} onChange={onChange} />
      <div>
        <Label>Items</Label>
        {items.map((item, i) => (
          <div key={i} className="mt-2 space-y-2 rounded border p-2">
            <Input
              placeholder="Title"
              value={item.title}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], title: e.target.value };
                setItems(next);
              }}
            />
            <Input
              placeholder="Description"
              value={item.description}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], description: e.target.value };
                setItems(next);
              }}
            />
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => setItems(items.filter((_, j) => j !== i))}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() =>
            setItems([...items, { title: "", description: "" }])
          }
        >
          Add Item
        </Button>
      </div>
    </>
  );
}

function CtaConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <>
      <StringField label="Headline" field="headline" form={form} onChange={onChange} />
      <StringField label="Description" field="description" form={form} onChange={onChange} />
      <StringField label="Button Text" field="buttonText" form={form} onChange={onChange} />
      <StringField label="Button Link" field="buttonLink" form={form} onChange={onChange} />
    </>
  );
}

function FaqConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const items = (form.items as { question: string; answer: string }[]) ?? [];

  function setItems(newItems: { question: string; answer: string }[]) {
    onChange({ ...form, items: newItems });
  }

  return (
    <>
      <StringField label="Title" field="title" form={form} onChange={onChange} />
      <div>
        <Label>Questions</Label>
        {items.map((item, i) => (
          <div key={i} className="mt-2 space-y-2 rounded border p-2">
            <Input
              placeholder="Question"
              value={item.question}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], question: e.target.value };
                setItems(next);
              }}
            />
            <Textarea
              placeholder="Answer"
              value={item.answer}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], answer: e.target.value };
                setItems(next);
              }}
            />
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => setItems(items.filter((_, j) => j !== i))}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() =>
            setItems([...items, { question: "", answer: "" }])
          }
        >
          Add Question
        </Button>
      </div>
    </>
  );
}

function ContactConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <>
      <StringField label="Title" field="title" form={form} onChange={onChange} />
      <StringField label="Description" field="description" form={form} onChange={onChange} />
      <StringField label="Email" field="email" form={form} onChange={onChange} />
      <StringField label="Phone" field="phone" form={form} onChange={onChange} />
    </>
  );
}

function ImageConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <>
      <StringField label="Image URL" field="src" form={form} onChange={onChange} />
      <StringField label="Alt Text" field="alt" form={form} onChange={onChange} />
      <StringField label="Caption" field="caption" form={form} onChange={onChange} />
    </>
  );
}

function StatsConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const items = (form.items as { value: string; label: string }[]) ?? [];

  function setItems(newItems: { value: string; label: string }[]) {
    onChange({ ...form, items: newItems });
  }

  return (
    <div>
      <Label>Stats</Label>
      {items.map((item, i) => (
        <div key={i} className="mt-2 space-y-2 rounded border p-2">
          <Input
            placeholder="Value (e.g. 100+)"
            value={item.value}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], value: e.target.value };
              setItems(next);
            }}
          />
          <Input
            placeholder="Label"
            value={item.label}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...next[i], label: e.target.value };
              setItems(next);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() => setItems(items.filter((_, j) => j !== i))}
          >
            Remove
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="mt-2"
        onClick={() => setItems([...items, { value: "", label: "" }])}
      >
        Add Stat
      </Button>
    </div>
  );
}

function SpacerConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return <NumberField label="Height (px)" field="height" form={form} onChange={onChange} />;
}

function GalleryConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const images = (form.images as { src: string; alt: string; caption?: string }[]) ?? [];

  function setImages(newImages: { src: string; alt: string; caption?: string }[]) {
    onChange({ ...form, images: newImages });
  }

  return (
    <div>
      <Label>Images</Label>
      {images.map((img, i) => (
        <div key={i} className="mt-2 space-y-2 rounded border p-2">
          <Input
            placeholder="Image URL"
            value={img.src}
            onChange={(e) => {
              const next = [...images];
              next[i] = { ...next[i], src: e.target.value };
              setImages(next);
            }}
          />
          <Input
            placeholder="Alt Text"
            value={img.alt}
            onChange={(e) => {
              const next = [...images];
              next[i] = { ...next[i], alt: e.target.value };
              setImages(next);
            }}
          />
          <Input
            placeholder="Caption"
            value={img.caption || ""}
            onChange={(e) => {
              const next = [...images];
              next[i] = { ...next[i], caption: e.target.value };
              setImages(next);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() => setImages(images.filter((_, j) => j !== i))}
          >
            Remove
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="mt-2"
        onClick={() => setImages([...images, { src: "", alt: "" }])}
      >
        Add Image
      </Button>
    </div>
  );
}

function CollectionConfig({
  form,
  onChange,
  collections,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
  collections: { value: string; label: string }[];
}) {
  return (
    <>
      <StringField label="Title" field="title" form={form} onChange={onChange} />
      <SelectField
        label="Collection"
        field="collectionSlug"
        options={[{ value: "", label: "Select a collection..." }, ...collections]}
        form={form}
        onChange={onChange}
      />
      <NumberField label="Limit" field="limit" form={form} onChange={onChange} />
    </>
  );
}

function TestimonialsConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const items = (form.items as { author: string; role: string; content: string }[]) ?? [];

  function setItems(newItems: { author: string; role: string; content: string }[]) {
    onChange({ ...form, items: newItems });
  }

  return (
    <div>
      <StringField label="Title" field="title" form={form} onChange={onChange} />
      <div className="mt-4">
        <Label>Testimonials</Label>
        {items.map((item, i) => (
          <div key={i} className="mt-2 space-y-2 rounded border p-2">
            <Input
              placeholder="Author (e.g. Jane Doe)"
              value={item.author}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], author: e.target.value };
                setItems(next);
              }}
            />
            <Input
              placeholder="Role (e.g. Customer)"
              value={item.role}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], role: e.target.value };
                setItems(next);
              }}
            />
            <Textarea
              placeholder="Testimonial Content"
              value={item.content}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], content: e.target.value };
                setItems(next);
              }}
            />
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => setItems(items.filter((_, j) => j !== i))}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => setItems([...items, { author: "", role: "", content: "" }])}
        >
          Add Testimonial
        </Button>
      </div>
    </div>
  );
}

// ── Pricing Config ─────────────────────────────────────────────────────────

function PricingConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const plans = (form.plans as {
    name: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    ctaText: string;
    ctaLink: string;
    highlighted: boolean;
  }[]) ?? [];

  function setPlans(newPlans: typeof plans) {
    onChange({ ...form, plans: newPlans });
  }

  return (
    <div>
      <StringField label="Title" field="title" form={form} onChange={onChange} />
      <StringField label="Subtitle" field="subtitle" form={form} onChange={onChange} />
      <div className="mt-4">
        <Label>Plans</Label>
        {plans.map((plan, i) => (
          <div key={i} className="mt-2 space-y-2 rounded border p-2">
            <Input
              placeholder="Plan Name"
              value={plan.name}
              onChange={(e) => {
                const next = [...plans];
                next[i] = { ...next[i], name: e.target.value };
                setPlans(next);
              }}
            />
            <Input
              placeholder="Price (e.g. $29)"
              value={plan.price}
              onChange={(e) => {
                const next = [...plans];
                next[i] = { ...next[i], price: e.target.value };
                setPlans(next);
              }}
            />
            <Input
              placeholder="Period (e.g. /month)"
              value={plan.period}
              onChange={(e) => {
                const next = [...plans];
                next[i] = { ...next[i], period: e.target.value };
                setPlans(next);
              }}
            />
            <Input
              placeholder="Description"
              value={plan.description}
              onChange={(e) => {
                const next = [...plans];
                next[i] = { ...next[i], description: e.target.value };
                setPlans(next);
              }}
            />
            <Input
              placeholder="CTA Text"
              value={plan.ctaText}
              onChange={(e) => {
                const next = [...plans];
                next[i] = { ...next[i], ctaText: e.target.value };
                setPlans(next);
              }}
            />
            <Input
              placeholder="CTA Link"
              value={plan.ctaLink}
              onChange={(e) => {
                const next = [...plans];
                next[i] = { ...next[i], ctaLink: e.target.value };
                setPlans(next);
              }}
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id={`highlight-${i}`}
                checked={plan.highlighted}
                onChange={(e) => {
                  const next = [...plans];
                  next[i] = { ...next[i], highlighted: e.target.checked };
                  setPlans(next);
                }}
              />
              <Label htmlFor={`highlight-${i}`}>Highlight as popular</Label>
            </div>
            <div>
              <Label>Features (one per line)</Label>
              <Textarea
                placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                value={plan.features.join("\n")}
                onChange={(e) => {
                  const next = [...plans];
                  next[i] = { ...next[i], features: e.target.value.split("\n").filter(Boolean) };
                  setPlans(next);
                }}
              />
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => setPlans(plans.filter((_, j) => j !== i))}
            >
              Remove Plan
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() =>
            setPlans([
              ...plans,
              {
                name: "",
                price: "",
                period: "",
                description: "",
                features: [],
                ctaText: "Get Started",
                ctaLink: "/",
                highlighted: false,
              },
            ])
          }
        >
          Add Plan
        </Button>
      </div>
    </div>
  );
}

// ── Team Config ────────────────────────────────────────────────────────────

function TeamConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const members = (form.members as { name: string; role: string; bio: string; image: string }[]) ?? [];

  function setMembers(newMembers: typeof members) {
    onChange({ ...form, members: newMembers });
  }

  return (
    <div>
      <StringField label="Title" field="title" form={form} onChange={onChange} />
      <StringField label="Subtitle" field="subtitle" form={form} onChange={onChange} />
      <div className="mt-4">
        <Label>Members</Label>
        {members.map((member, i) => (
          <div key={i} className="mt-2 space-y-2 rounded border p-2">
            <Input
              placeholder="Name"
              value={member.name}
              onChange={(e) => {
                const next = [...members];
                next[i] = { ...next[i], name: e.target.value };
                setMembers(next);
              }}
            />
            <Input
              placeholder="Role"
              value={member.role}
              onChange={(e) => {
                const next = [...members];
                next[i] = { ...next[i], role: e.target.value };
                setMembers(next);
              }}
            />
            <Textarea
              placeholder="Bio"
              value={member.bio}
              onChange={(e) => {
                const next = [...members];
                next[i] = { ...next[i], bio: e.target.value };
                setMembers(next);
              }}
            />
            <StringField label="Photo URL" field="image" form={member} onChange={(v) => {
              const next = [...members];
              next[i] = { ...next[i], image: v.image as string };
              setMembers(next);
            }} />
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => setMembers(members.filter((_, j) => j !== i))}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() =>
            setMembers([...members, { name: "", role: "", bio: "", image: "" }])
          }
        >
          Add Member
        </Button>
      </div>
    </div>
  );
}

// ── Logo Cloud Config ──────────────────────────────────────────────────────

function LogosConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  const logos = (form.logos as { src: string; name: string }[]) ?? [];

  function setLogos(newLogos: typeof logos) {
    onChange({ ...form, logos: newLogos });
  }

  return (
    <div>
      <StringField label="Title" field="title" form={form} onChange={onChange} />
      <div className="mt-4">
        <Label>Logos</Label>
        {logos.map((logo, i) => (
          <div key={i} className="mt-2 space-y-2 rounded border p-2">
            <Input
              placeholder="Company Name"
              value={logo.name}
              onChange={(e) => {
                const next = [...logos];
                next[i] = { ...next[i], name: e.target.value };
                setLogos(next);
              }}
            />
            <Input
              placeholder="Logo Image URL"
              value={logo.src}
              onChange={(e) => {
                const next = [...logos];
                next[i] = { ...next[i], src: e.target.value };
                setLogos(next);
              }}
            />
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              onClick={() => setLogos(logos.filter((_, j) => j !== i))}
            >
              Remove
            </Button>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => setLogos([...logos, { src: "", name: "" }])}
        >
          Add Logo
        </Button>
      </div>
    </div>
  );
}

// ── Newsletter Config ──────────────────────────────────────────────────────

function NewsletterConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <>
      <StringField label="Title" field="title" form={form} onChange={onChange} />
      <StringField label="Subtitle" field="subtitle" form={form} onChange={onChange} />
      <StringField label="Placeholder" field="placeholder" form={form} onChange={onChange} />
      <StringField label="Button Text" field="buttonText" form={form} onChange={onChange} />
      <SelectField
        label="Background"
        field="background"
        options={[
          { value: "light", label: "Light" },
          { value: "muted", label: "Muted" },
          { value: "dark", label: "Dark (Primary)" },
        ]}
        form={form}
        onChange={onChange}
      />
    </>
  );
}

// ── Video Config ───────────────────────────────────────────────────────────

function VideoConfig({
  form,
  onChange,
}: {
  form: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <>
      <StringField label="YouTube/Vimeo URL" field="url" form={form} onChange={onChange} />
      <StringField label="Caption" field="caption" form={form} onChange={onChange} />
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="autoplay"
          checked={(form.autoplay as boolean) ?? false}
          onChange={(e) => onChange({ ...form, autoplay: e.target.checked })}
        />
        <Label htmlFor="autoplay">Autoplay</Label>
      </div>
    </>
  );
}

