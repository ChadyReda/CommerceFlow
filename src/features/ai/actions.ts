"use server";

import { auth } from "@/auth";
import { getSettings } from "@/features/settings/data";
import { callAi } from "@/lib/ai";

function getConfig(settings: Awaited<ReturnType<typeof getSettings>>) {
  const apiKey = settings?.aiApiKey || process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("OpenRouter API key not configured. Add it in Settings.");
  return { apiKey, model: settings?.aiModel ?? undefined };
}

// ── Product Description ───────────────────────────────────────────────────

export async function generateDescription(
  productName: string,
  category: string,
  features: string,
  tone: string = "professional",
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const settings = await getSettings();
  const config = getConfig(settings);

  return callAi(
    config,
    `You are an expert ecommerce copywriter. Write a product description in a ${tone} tone.
Format the response as clean HTML paragraphs (<p> tags). Include a short intro, key features (as a <ul> list), and a closing paragraph.
Do not wrap in markdown or code blocks.`,
    `Product: ${productName}
Category: ${category}
Key Features: ${features || "Not specified"}

Write a compelling product description.`,
  );
}

// ── SEO Generation ────────────────────────────────────────────────────────

export async function generateSeo(
  productName: string,
  description: string,
  category: string,
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const settings = await getSettings();
  const config = getConfig(settings);

  const result = await callAi(
    config,
    `You are an SEO specialist for ecommerce. Given a product, generate:
1. A meta title (max 60 chars)
2. A meta description (max 160 chars)
3. 5-8 comma-separated keywords

Return as JSON only:
{ "metaTitle": "...", "metaDescription": "...", "keywords": "..." }`,
    `Product: ${productName}
Description: ${description || "Not specified"}
Category: ${category}`,
  );

  try {
    return JSON.parse(result);
  } catch {
    return {
      metaTitle: productName,
      metaDescription: description?.slice(0, 160) ?? productName,
      keywords: category,
    };
  }
}

// ── Product Type Generation ───────────────────────────────────────────────

export async function generateProductTypeFields(
  typeName: string,
  description: string,
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const settings = await getSettings();
  const config = getConfig(settings);

  const result = await callAi(
    config,
    `You are a data architect for ecommerce platforms. Given a product type name and description, suggest 5-10 custom fields that products of this type should have.

Available field types: text, number, date, boolean, select, multiSelect, currency, image, richText, json

Return as JSON array only:
[{ "name": "field_name", "label": "Field Label", "type": "text", "required": true, "options": ["option1", "option2"] }]

- Use snake_case for name, Title Case for label
- For select/multiSelect types, provide options array
- Only include options for select/multiSelect types
- Mark truly essential fields as required: true`,
    `Product Type: ${typeName}
Description: ${description || "Not specified"}`,
  );

  try {
    return JSON.parse(result);
  } catch {
    return [];
  }
}

// ── Field Suggestions ─────────────────────────────────────────────────────

export async function suggestFields(
  existingFields: string,
  typeName: string,
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const settings = await getSettings();
  const config = getConfig(settings);

  const result = await callAi(
    config,
    `You are a data architect. Given a product type and its existing fields, suggest 3-5 additional useful fields that are missing.

Available field types: text, number, date, boolean, select, multiSelect, currency, image, richText, json

Return as JSON array only:
[{ "name": "field_name", "label": "Field Label", "type": "text", "required": false, "reason": "Why this field is useful" }]`,
    `Product Type: ${typeName}
Existing Fields: ${existingFields || "None yet"}`,
  );

  try {
    return JSON.parse(result);
  } catch {
    return [];
  }
}

// ── Layout Suggestion ─────────────────────────────────────────────────────

export async function suggestLayout(
  productName: string,
  category: string,
  typeName: string,
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  const settings = await getSettings();
  const config = getConfig(settings);

  const result = await callAi(
    config,
    `You are a UX designer for ecommerce. Suggest a page layout for a product detail page.

Available blocks: gallery, priceCard, description, specifications, reviews, faq, downloads

Return as JSON array only, ordered from top to bottom:
[{ "blockType": "gallery", "reason": "Why this block should appear here" }]

Include 4-7 blocks with a brief reason for each. Start with gallery, end with a logical closing block.`,
    `Product: ${productName}
Category: ${category}
Product Type: ${typeName || "Not specified"}`,
  );

  try {
    return JSON.parse(result);
  } catch {
    return [];
  }
}
