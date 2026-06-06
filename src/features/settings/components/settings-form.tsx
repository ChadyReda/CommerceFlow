"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { updateSettings } from "../actions";
import type { SiteSettings, SocialLink } from "../types";

interface SettingsFormProps {
  settings: SiteSettings;
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    siteName: settings.siteName ?? "",
    logo: settings.logo ?? "",
    contactEmail: settings.contactEmail ?? "",
    contactPhone: settings.contactPhone ?? "",
    address: (settings.address as Record<string, string>) ?? {},
    socialLinks: (settings.socialLinks as SocialLink[]) ?? [],
    currency: settings.currency ?? "USD",
    taxRate: settings.taxRate ?? "8.00",
    taxIncluded: settings.taxIncluded ?? "excluded",
    aiApiKey: settings.aiApiKey ?? "",
    aiModel: settings.aiModel ?? "openai/gpt-4o-mini",
  });

  function setField(field: string, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function setAddressField(field: string, value: string) {
    setForm((prev) => ({
      ...prev,
      address: { ...prev.address, [field]: value },
    }));
  }

  function setSocial(i: number, field: string, value: string) {
    const links = [...form.socialLinks];
    links[i] = { ...links[i], [field]: value };
    setField("socialLinks", links);
  }

  function addSocial() {
    setField("socialLinks", [
      ...form.socialLinks,
      { platform: "", url: "", label: "" },
    ]);
  }

  function removeSocial(i: number) {
    setField(
      "socialLinks",
      form.socialLinks.filter((_, j) => j !== i),
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateSettings({
        siteName: form.siteName,
        logo: form.logo,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone,
        address: form.address as Record<string, unknown>,
        socialLinks: form.socialLinks,
        currency: form.currency,
        taxRate: form.taxRate,
        taxIncluded: form.taxIncluded,
        aiApiKey: form.aiApiKey,
        aiModel: form.aiModel,
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Site Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your store&apos;s global configuration.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 size-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-lg border p-4">
          <h2 className="font-semibold">Branding</h2>
          <div>
            <Label htmlFor="sn">Site Name</Label>
            <Input
              id="sn"
              value={form.siteName}
              onChange={(e) => setField("siteName", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="logo">Logo URL</Label>
            <Input
              id="logo"
              placeholder="https://example.com/logo.png"
              value={form.logo}
              onChange={(e) => setField("logo", e.target.value)}
            />
            {form.logo ? (
              <div className="mt-2 rounded-md border p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.logo}
                  alt="Logo preview"
                  className="max-h-12 object-contain"
                />
              </div>
            ) : null}
          </div>
        </div>

        <div className="space-y-4 rounded-lg border p-4">
          <h2 className="font-semibold">Contact Information</h2>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={form.contactEmail}
              onChange={(e) => setField("contactEmail", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={form.contactPhone}
              onChange={(e) => setField("contactPhone", e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4 rounded-lg border p-4">
          <h2 className="font-semibold">Address</h2>
          <div>
            <Label htmlFor="street">Street</Label>
            <Input
              id="street"
              value={form.address.street ?? ""}
              onChange={(e) => setAddressField("street", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={form.address.city ?? ""}
                onChange={(e) => setAddressField("city", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={form.address.state ?? ""}
                onChange={(e) => setAddressField("state", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="zip">ZIP Code</Label>
              <Input
                id="zip"
                value={form.address.zip ?? ""}
                onChange={(e) => setAddressField("zip", e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={form.address.country ?? ""}
                onChange={(e) => setAddressField("country", e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-lg border p-4">
          <h2 className="font-semibold">Currency & Tax</h2>
          <div>
            <Label htmlFor="currency">Currency</Label>
            <select
              id="currency"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              value={form.currency}
              onChange={(e) => setField("currency", e.target.value)}
            >
              {["USD", "EUR", "GBP", "JPY", "CAD", "AUD"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="taxRate">Tax Rate (%)</Label>
            <Input
              id="taxRate"
              type="number"
              step="0.01"
              value={form.taxRate}
              onChange={(e) => setField("taxRate", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="taxIncluded">Tax Display</Label>
            <select
              id="taxIncluded"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              value={form.taxIncluded}
              onChange={(e) => setField("taxIncluded", e.target.value)}
            >
              <option value="excluded">Excluded (shown at checkout)</option>
              <option value="included">Included in prices</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Social Links</h2>
          <Button variant="outline" size="sm" onClick={addSocial}>
            <Plus className="mr-1 size-3" />
            Add Link
          </Button>
        </div>
        {form.socialLinks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No social links configured.
          </p>
        ) : (
          <div className="space-y-3">
            {form.socialLinks.map((link, i) => (
              <div key={i} className="flex items-end gap-2">
                <div className="flex-1">
                  <Label className="text-xs">Platform</Label>
                  <Input
                    placeholder="Twitter"
                    value={link.platform}
                    onChange={(e) => setSocial(i, "platform", e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Label className="text-xs">URL</Label>
                  <Input
                    placeholder="https://twitter.com/..."
                    value={link.url}
                    onChange={(e) => setSocial(i, "url", e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Label className="text-xs">Label (optional)</Label>
                  <Input
                    placeholder="Follow us"
                    value={link.label ?? ""}
                    onChange={(e) => setSocial(i, "label", e.target.value)}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 shrink-0 text-destructive"
                  onClick={() => removeSocial(i)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-lg border p-4">
        <h2 className="font-semibold">AI Integration</h2>
        <p className="text-xs text-muted-foreground">
          Configure OpenRouter to enable AI-powered tools (description generation, SEO, field suggestions, etc.).
          Your API key is stored securely in the database.
        </p>
        <div>
          <Label htmlFor="aiKey">OpenRouter API Key</Label>
          <Input
            id="aiKey"
            type="password"
            placeholder="sk-or-v1-..."
            value={form.aiApiKey}
            onChange={(e) => setField("aiApiKey", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="aiModel">Model</Label>
          <Input
            id="aiModel"
            placeholder="openai/gpt-4o-mini"
            value={form.aiModel}
            onChange={(e) => setField("aiModel", e.target.value)}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Any OpenRouter model slug (e.g. anthropic/claude-3-haiku, openai/gpt-4o)
          </p>
        </div>
      </div>
    </div>
  );
}
