import type { LayoutBlockRow } from "./types";

export function hasRequiredOptionFields(blocks: LayoutBlockRow[]): boolean {
  const result = blocks.some(
    (b) =>
      b.blockType === "productOptions" &&
      (b.config as { fields?: { required?: boolean }[] })?.fields?.some((f) => f.required),
  );
  console.log("[hasRequiredOptionFields] blocks:", blocks, "result:", result);
  return result;
}
