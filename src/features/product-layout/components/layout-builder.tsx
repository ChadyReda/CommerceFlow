"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  GripVertical,
  Plus,
  X,
  Settings2,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import {
  addBlock,
  removeBlock,
  setBlockOrdinals,
  updateBlockConfig,
  getAllProductTypeFields,
  type FieldOption,
} from "../actions";
import { BLOCK_TYPE_META, type BlockType, type LayoutBlockRow, type LayoutWithBlocks } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface LayoutBuilderProps {
  layout: LayoutWithBlocks;
}

export function LayoutBuilder({ layout }: LayoutBuilderProps) {
  const router = useRouter();
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [configOpen, setConfigOpen] = useState<string | null>(null);

  const blocks = [...layout.blocks].sort((a, b) => a.ordinal - b.ordinal);

  async function handleAddBlock(blockType: BlockType) {
    const fd = new FormData();
    fd.set("blockType", blockType);
    await addBlock(layout.id, undefined, fd);
    router.refresh();
  }

  async function handleRemove(blockId: string) {
    if (!confirm("Remove this block?")) return;
    await removeBlock(blockId);
    router.refresh();
  }

  async function handleMove(blockId: string, direction: -1 | 1) {
    const idx = blocks.findIndex((b) => b.id === blockId);
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= blocks.length) return;

    const reordered = blocks.map((b) => b.id);
    [reordered[idx], reordered[targetIdx]] = [reordered[targetIdx], reordered[idx]];
    await setBlockOrdinals(layout.id, reordered);
    router.refresh();
  }

  async function handleConfigSave(
    blockId: string,
    config: Record<string, unknown>,
  ) {
    await updateBlockConfig(blockId, config);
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

  async function handleDrop(e: React.DragEvent, targetIdx: number) {
    e.preventDefault();
    if (dragIndex === null || dragIndex === targetIdx) return;

    const ids = blocks.map((b) => b.id);
    const [moved] = ids.splice(dragIndex, 1);
    ids.splice(targetIdx, 0, moved);
    await setBlockOrdinals(layout.id, ids);
    setDragIndex(null);
    router.refresh();
  }

  function handleDragEnd() {
    setDragIndex(null);
  }

  const unusedTypes = (Object.keys(BLOCK_TYPE_META) as BlockType[]).filter(
    (t) => !blocks.some((b) => b.blockType === t),
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
      <div className="lg:col-span-3 space-y-3">
        {blocks.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No blocks yet. Add blocks from the palette to build your product
              page layout.
            </CardContent>
          </Card>
        ) : (
          blocks.map((block, idx) => (
            <div
              key={block.id}
              draggable
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              className={`rounded-lg border bg-card transition-shadow ${
                dragIndex === idx ? "opacity-50 ring-2 ring-primary" : ""
              }`}
            >
              <div className="flex items-center justify-between border-b bg-muted/30 px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="cursor-grab text-muted-foreground hover:text-foreground">
                    <GripVertical className="size-4" />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {BLOCK_TYPE_META[block.blockType]?.label ?? block.blockType}
                  </span>
                  <Badge variant="outline" className="text-[10px] font-mono">
                    #{idx + 1}
                  </Badge>
                </div>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => handleMove(block.id, -1)}
                    disabled={idx === 0}
                    className="rounded p-0.5 text-muted-foreground hover:bg-accent disabled:opacity-30"
                  >
                    <ChevronUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => handleMove(block.id, 1)}
                    disabled={idx === blocks.length - 1}
                    className="rounded p-0.5 text-muted-foreground hover:bg-accent disabled:opacity-30"
                  >
                    <ChevronDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() =>
                      setConfigOpen(
                        configOpen === block.id ? null : block.id,
                      )
                    }
                    className="rounded p-0.5 text-muted-foreground hover:bg-accent"
                  >
                    <Settings2 className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => handleRemove(block.id)}
                    className="rounded p-0.5 text-muted-foreground hover:bg-accent"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <div className="pointer-events-none opacity-60">
                  <BlockPreview block={block} />
                </div>
              </div>
              {configOpen === block.id ? (
                <div className="border-t px-4 py-3">
                  <BlockConfigPanel
                    block={block}
                    onSave={(config) => handleConfigSave(block.id, config)}
                    onClose={() => setConfigOpen(null)}
                  />
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Block Palette</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {unusedTypes.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                All block types are placed.
              </p>
            ) : (
              unusedTypes.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleAddBlock(t)}
                  className="flex w-full items-center justify-between rounded border px-2.5 py-2 text-left text-xs hover:bg-accent"
                >
                  <div>
                    <p className="font-medium">
                      {BLOCK_TYPE_META[t].label}
                    </p>
                    <p className="text-muted-foreground">
                      {BLOCK_TYPE_META[t].description}
                    </p>
                  </div>
                  <Plus className="size-4 shrink-0 text-muted-foreground" />
                </button>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BlockPreview({ block }: { block: LayoutBlockRow }) {
  const meta = BLOCK_TYPE_META[block.blockType];
  return (
    <div className="flex items-center gap-3 rounded border border-dashed px-3 py-2">
      <div className="flex-1">
        <p className="text-sm font-medium">{meta?.label}</p>
        <p className="text-xs text-muted-foreground">{meta?.description}</p>
      </div>
    </div>
  );
}

const DEFAULT_FAQ_ITEMS: { question: string; answer: string }[] = [
  {
    question: "What is the warranty period?",
    answer: "This product comes with a standard 1-year manufacturer warranty covering defects in materials and workmanship.",
  },
  {
    question: "Does this product support international shipping?",
    answer: "Yes, we ship to most countries worldwide. Shipping costs and delivery times vary by destination.",
  },
  {
    question: "Can I return this product?",
    answer: "Returns are accepted within 30 days of purchase. The product must be in its original condition and packaging.",
  },
];

const DEFAULT_DOWNLOAD_ITEMS: { name: string; description: string }[] = [
  { name: "Product Datasheet", description: "PDF, 2.4 MB" },
  { name: "User Manual", description: "PDF, 8.1 MB" },
  { name: "Compliance Certificate", description: "PDF, 0.5 MB" },
];

function BlockConfigPanel({
  block,
  onSave,
  onClose,
}: {
  block: LayoutBlockRow;
  onSave: (config: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const [config, setConfig] = useState<Record<string, unknown>>(() => {
    const cfg = block.config as Record<string, unknown>;
    if (block.blockType === "faq" && !cfg.items) {
      return { ...cfg, items: DEFAULT_FAQ_ITEMS };
    }
    if (block.blockType === "downloads" && !cfg.items) {
      return { ...cfg, items: DEFAULT_DOWNLOAD_ITEMS };
    }
    return cfg;
  });

  function set(key: string, value: unknown) {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="space-y-3 text-sm">
      <p className="font-medium text-xs text-muted-foreground uppercase tracking-wider">
        {BLOCK_TYPE_META[block.blockType].label} Settings
      </p>
      <ConfigFields blockType={block.blockType} config={config} set={set} />
      <div className="flex gap-2">
        <Button size="sm" className="text-xs h-7" onClick={() => onSave(config)}>
          Apply
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="text-xs h-7"
          onClick={onClose}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

function ConfigFields({
  blockType,
  config,
  set,
}: {
  blockType: BlockType;
  config: Record<string, unknown>;
  set: (key: string, value: unknown) => void;
}) {
  switch (blockType) {
    case "gallery":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <span className="text-xs w-28">Layout</span>
            <select
              value={String(config.layout ?? "grid")}
              onChange={(e) => set("layout", e.target.value)}
              className="flex h-7 flex-1 rounded border border-input bg-transparent px-2 text-xs"
            >
              <option value="grid">Grid</option>
              <option value="carousel">Carousel</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            <span className="text-xs w-28">Thumbnails</span>
            <select
              value={String(config.thumbnailPosition ?? "bottom")}
              onChange={(e) => set("thumbnailPosition", e.target.value)}
              className="flex h-7 flex-1 rounded border border-input bg-transparent px-2 text-xs"
            >
              <option value="bottom">Bottom</option>
              <option value="left">Left</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.showZoom ?? true)}
              onChange={(e) => set("showZoom", e.target.checked)}
            />
            <span className="text-xs">Show zoom</span>
          </label>
        </div>
      );

    case "priceCard":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.showCompareAt ?? true)}
              onChange={(e) => set("showCompareAt", e.target.checked)}
            />
            <span className="text-xs">Show compare-at price</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.showBadge ?? false)}
              onChange={(e) => set("showBadge", e.target.checked)}
            />
            <span className="text-xs">Show badge</span>
          </label>
          <label className="flex items-center gap-2">
            <span className="text-xs w-28">Badge text</span>
            <input
              value={String(config.badgeText ?? "Sale")}
              onChange={(e) => set("badgeText", e.target.value)}
              className="flex h-7 flex-1 rounded border border-input bg-transparent px-2 text-xs"
            />
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.showQuantity ?? true)}
              onChange={(e) => set("showQuantity", e.target.checked)}
            />
            <span className="text-xs">Show quantity selector</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.showAddToCart ?? true)}
              onChange={(e) => set("showAddToCart", e.target.checked)}
            />
            <span className="text-xs">Show add to cart button</span>
          </label>
        </div>
      );

    case "description":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <span className="text-xs w-28">Truncate at</span>
            <input
              type="number"
              value={Number(config.truncateLength ?? 300)}
              onChange={(e) => set("truncateLength", parseInt(e.target.value) || 300)}
              className="flex h-7 w-20 rounded border border-input bg-transparent px-2 text-xs"
            />
            <span className="text-xs text-muted-foreground">chars</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.showFullByDefault ?? false)}
              onChange={(e) => set("showFullByDefault", e.target.checked)}
            />
            <span className="text-xs">Show full by default</span>
          </label>
        </div>
      );

    case "specifications":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <span className="text-xs w-28">Columns</span>
            <select
              value={String(config.columns ?? 2)}
              onChange={(e) => set("columns", parseInt(e.target.value) || 2)}
              className="flex h-7 w-20 rounded border border-input bg-transparent px-2 text-xs"
            >
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.showEmpty ?? false)}
              onChange={(e) => set("showEmpty", e.target.checked)}
            />
            <span className="text-xs">Show empty fields</span>
          </label>
          <div>
            <span className="text-xs font-medium">Field slugs (optional)</span>
            <p className="text-[10px] text-muted-foreground mb-1">
              Leave empty to show all. Enter one slug per line.
            </p>
            <textarea
              value={((config.fields as string[]) ?? []).join("\n")}
              onChange={(e) =>
                set(
                  "fields",
                  e.target.value
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                )
              }
              className="flex h-20 w-full rounded border border-input bg-transparent px-2 py-1 text-xs"
              placeholder={"screen_size\nweight\ncolor"}
            />
          </div>
        </div>
      );

    case "reviews":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.allowNew ?? true)}
              onChange={(e) => set("allowNew", e.target.checked)}
            />
            <span className="text-xs">Allow new reviews</span>
          </label>
          <label className="flex items-center gap-2">
            <span className="text-xs w-28">Sort order</span>
            <select
              value={String(config.sortOrder ?? "newest")}
              onChange={(e) => set("sortOrder", e.target.value)}
              className="flex h-7 flex-1 rounded border border-input bg-transparent px-2 text-xs"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="highest">Highest rated</option>
              <option value="lowest">Lowest rated</option>
            </select>
          </label>
        </div>
      );

    case "faq":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.accordion ?? true)}
              onChange={(e) => set("accordion", e.target.checked)}
            />
            <span className="text-xs">Accordion mode</span>
          </label>
          <Separator />
          <div>
            <span className="text-xs font-medium">FAQ Items</span>
            <div className="mt-1 space-y-2">
              {((config.items as { question: string; answer: string }[]) ?? []).map(
                (item, i) => (
                  <div key={i} className="space-y-1 rounded border p-2">
                    <input
                      placeholder="Question"
                      value={item.question}
                      onChange={(e) => {
                        const next = [
                          ...((config.items as { question: string; answer: string }[]) ??
                            []),
                        ];
                        next[i] = { ...next[i], question: e.target.value };
                        set("items", next);
                      }}
                      className="flex h-7 w-full rounded border border-input bg-transparent px-2 text-xs"
                    />
                    <textarea
                      placeholder="Answer"
                      value={item.answer}
                      onChange={(e) => {
                        const next = [
                          ...((config.items as { question: string; answer: string }[]) ??
                            []),
                        ];
                        next[i] = { ...next[i], answer: e.target.value };
                        set("items", next);
                      }}
                      className="flex h-14 w-full rounded border border-input bg-transparent px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [
                          ...((config.items as { question: string; answer: string }[]) ??
                            []),
                        ];
                        next.splice(i, 1);
                        set("items", next);
                      }}
                      className="text-xs text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ),
              )}
              <button
                type="button"
                onClick={() => {
                  const next = [
                    ...((config.items as { question: string; answer: string }[]) ?? []),
                    { question: "", answer: "" },
                  ];
                  set("items", next);
                }}
                className="w-full rounded border border-dashed px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
              >
                + Add Item
              </button>
            </div>
          </div>
        </div>
      );

    case "downloads":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(config.showDescription ?? true)}
              onChange={(e) => set("showDescription", e.target.checked)}
            />
            <span className="text-xs">Show file descriptions</span>
          </label>
          <Separator />
          <div>
            <span className="text-xs font-medium">Download Items</span>
            <div className="mt-1 space-y-2">
              {((config.items as { name: string; description?: string; url?: string }[]) ?? []).map(
                (item, i) => (
                  <div key={i} className="space-y-1 rounded border p-2">
                    <input
                      placeholder="File name"
                      value={item.name}
                      onChange={(e) => {
                        const next = [
                          ...((config.items as { name: string; description?: string; url?: string }[]) ??
                            []),
                        ];
                        next[i] = { ...next[i], name: e.target.value };
                        set("items", next);
                      }}
                      className="flex h-7 w-full rounded border border-input bg-transparent px-2 text-xs"
                    />
                    <input
                      placeholder="Description (optional)"
                      value={item.description ?? ""}
                      onChange={(e) => {
                        const next = [
                          ...((config.items as { name: string; description?: string; url?: string }[]) ??
                            []),
                        ];
                        next[i] = { ...next[i], description: e.target.value };
                        set("items", next);
                      }}
                      className="flex h-7 w-full rounded border border-input bg-transparent px-2 text-xs"
                    />
                    <input
                      placeholder="File URL (optional)"
                      value={item.url ?? ""}
                      onChange={(e) => {
                        const next = [
                          ...((config.items as { name: string; description?: string; url?: string }[]) ??
                            []),
                        ];
                        next[i] = { ...next[i], url: e.target.value };
                        set("items", next);
                      }}
                      className="flex h-7 w-full rounded border border-input bg-transparent px-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [
                          ...((config.items as { name: string; description?: string; url?: string }[]) ??
                            []),
                        ];
                        next.splice(i, 1);
                        set("items", next);
                      }}
                      className="text-xs text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ),
              )}
              <button
                type="button"
                onClick={() => {
                  const next = [
                    ...((config.items as { name: string; description?: string; url?: string }[]) ?? []),
                    { name: "", description: "", url: "" },
                  ];
                  set("items", next);
                }}
                className="w-full rounded border border-dashed px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
              >
                + Add Item
              </button>
            </div>
          </div>
        </div>
      );

    case "productOptions":
      return (
        <ProductOptionsConfig config={config} set={set} />
      );

    default:
      return null;
  }
}

function ProductOptionsConfig({
  config,
  set,
}: {
  config: Record<string, unknown>;
  set: (key: string, value: unknown) => void;
}) {
  const [allFields, setAllFields] = useState<FieldOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllProductTypeFields().then((fields) => {
      setAllFields(fields);
      setLoading(false);
    });
  }, []);

  const grouped = allFields.reduce<Record<string, FieldOption[]>>((acc, f) => {
    if (!acc[f.typeName]) acc[f.typeName] = [];
    acc[f.typeName].push(f);
    return acc;
  }, {});

  const fields = (config.fields as { slug: string; label: string; inputType: string; required: boolean }[]) ?? [];

  function updateField(i: number, patch: Partial<(typeof fields)[number]>) {
    const next = [...fields];
    next[i] = { ...next[i], ...patch };
    set("fields", next);
  }

  function handleFieldSelect(i: number, fieldSlug: string) {
    const selected = allFields.find((f) => f.fieldSlug === fieldSlug);
    if (selected) {
      updateField(i, {
        slug: selected.fieldSlug,
        label: selected.fieldName,
        inputType: selected.fieldType === "multiSelect" ? "select" : "select",
      });
    }
  }

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={Boolean(config.showAddToCart ?? true)}
          onChange={(e) => set("showAddToCart", e.target.checked)}
        />
        <span className="text-xs">Show add to cart button</span>
      </label>
      <Separator />
      <div>
        <span className="text-xs font-medium">Option Fields</span>
        <p className="text-[10px] text-muted-foreground mb-1">
          Select fields from product types to show as customer-facing options.
        </p>
        <div className="mt-1 space-y-2">
          {fields.map((field, i) => (
            <div key={i} className="space-y-1 rounded border p-2">
              {loading ? (
                <div className="text-[10px] text-muted-foreground">Loading fields...</div>
              ) : (
                <select
                  value={field.slug}
                  onChange={(e) => handleFieldSelect(i, e.target.value)}
                  className="flex h-7 w-full rounded border border-input bg-transparent px-2 text-xs"
                >
                  <option value="">-- Select a field --</option>
                  {Object.entries(grouped).map(([typeName, typeFields]) => (
                    <optgroup key={typeName} label={typeName}>
                      {typeFields.map((f) => (
                        <option key={f.fieldSlug} value={f.fieldSlug}>
                          {f.fieldName} ({f.fieldSlug})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              )}
              <input
                placeholder="Label (e.g. Color)"
                value={field.label}
                onChange={(e) => updateField(i, { label: e.target.value })}
                className="flex h-7 w-full rounded border border-input bg-transparent px-2 text-xs"
              />
              <div className="flex items-center gap-2">
                <select
                  value={field.inputType}
                  onChange={(e) => updateField(i, { inputType: e.target.value })}
                  className="flex h-7 flex-1 rounded border border-input bg-transparent px-2 text-xs"
                >
                  <option value="select">Dropdown</option>
                  <option value="radio">Radio Buttons</option>
                </select>
                <label className="flex items-center gap-1 text-xs">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) => updateField(i, { required: e.target.checked })}
                  />
                  Required
                </label>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = [...fields];
                  next.splice(i, 1);
                  set("fields", next);
                }}
                className="text-xs text-destructive hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const next = [...fields, { slug: "", label: "", inputType: "select", required: true }];
              set("fields", next);
            }}
            className="w-full rounded border border-dashed px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
          >
            + Add Field
          </button>
        </div>
      </div>
    </div>
  );
}
