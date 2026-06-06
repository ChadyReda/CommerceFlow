"use client";

import { useState } from "react";
import { Sparkles, Loader2, Copy, Check, FileText, Search, Database, Layout, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  generateDescription,
  generateSeo,
  generateProductTypeFields,
  suggestFields,
  suggestLayout,
} from "../actions";

type ToolTab = "description" | "seo" | "product-type" | "field-suggest" | "layout";

export function AiTools() {
  const [tab, setTab] = useState<ToolTab>("description");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Description
  const [descName, setDescName] = useState("");
  const [descCategory, setDescCategory] = useState("");
  const [descFeatures, setDescFeatures] = useState("");
  const [descTone, setDescTone] = useState("professional");
  const [descResult, setDescResult] = useState("");

  // SEO
  const [seoName, setSeoName] = useState("");
  const [seoDesc, setSeoDesc] = useState("");
  const [seoCategory, setSeoCategory] = useState("");
  const [seoResult, setSeoResult] = useState<{ metaTitle: string; metaDescription: string; keywords: string } | null>(null);

  // Product Type
  const [ptName, setPtName] = useState("");
  const [ptDesc, setPtDesc] = useState("");
  const [ptResult, setPtResult] = useState<any[]>([]);

  // Field Suggestions
  const [fsType, setFsType] = useState("");
  const [fsExisting, setFsExisting] = useState("");
  const [fsResult, setFsResult] = useState<any[]>([]);

  // Layout
  const [layName, setLayName] = useState("");
  const [layCategory, setLayCategory] = useState("");
  const [layType, setLayType] = useState("");
  const [layResult, setLayResult] = useState<any[]>([]);

  async function run(fn: () => Promise<any>) {
    setLoading(true);
    try {
      return await fn();
    } finally {
      setLoading(false);
    }
  }

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Sparkles className="size-5 text-muted-foreground" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">AI Tools</h1>
          <p className="text-sm text-muted-foreground">
            Generate product descriptions, SEO metadata, field schemas, and layout suggestions using AI.
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as ToolTab)}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="description" className="gap-1.5">
            <FileText className="size-3.5" />
            <span className="hidden sm:inline">Description</span>
          </TabsTrigger>
          <TabsTrigger value="seo" className="gap-1.5">
            <Search className="size-3.5" />
            <span className="hidden sm:inline">SEO</span>
          </TabsTrigger>
          <TabsTrigger value="product-type" className="gap-1.5">
            <Database className="size-3.5" />
            <span className="hidden sm:inline">Product Type</span>
          </TabsTrigger>
          <TabsTrigger value="field-suggest" className="gap-1.5">
            <Lightbulb className="size-3.5" />
            <span className="hidden sm:inline">Field Suggestions</span>
          </TabsTrigger>
          <TabsTrigger value="layout" className="gap-1.5">
            <Layout className="size-3.5" />
            <span className="hidden sm:inline">Layout</span>
          </TabsTrigger>
        </TabsList>

        {/* ── Description ── */}
        <TabsContent value="description" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Description Generator</CardTitle>
              <CardDescription>
                Generate a professional product description with features list and CTA.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="dn">Product Name</Label>
                  <Input id="dn" value={descName} onChange={(e) => setDescName(e.target.value)} placeholder="Wireless Bluetooth Headphones" />
                </div>
                <div>
                  <Label htmlFor="dc">Category</Label>
                  <Input id="dc" value={descCategory} onChange={(e) => setDescCategory(e.target.value)} placeholder="Electronics / Audio" />
                </div>
              </div>
              <div>
                <Label htmlFor="df">Key Features (one per line)</Label>
                <Textarea id="df" value={descFeatures} onChange={(e) => setDescFeatures(e.target.value)} placeholder="30-hour battery life&#10;Active noise cancellation&#10;Premium comfort fit" rows={4} />
              </div>
              <div className="flex items-center gap-4">
                <div>
                  <Label htmlFor="dt">Tone</Label>
                  <select id="dt" className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" value={descTone} onChange={(e) => setDescTone(e.target.value)}>
                    <option value="professional">Professional</option>
                    <option value="casual">Casual</option>
                    <option value="luxury">Luxury</option>
                    <option value="technical">Technical</option>
                  </select>
                </div>
                <Button
                  className="mt-5"
                  disabled={loading || !descName}
                  onClick={async () => {
                    const res = await run(() => generateDescription(descName, descCategory, descFeatures, descTone));
                    setDescResult(res);
                  }}
                >
                  {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
                  Generate
                </Button>
              </div>
              {descResult ? (
                <div className="relative rounded-md border bg-muted/30 p-4">
                  <Button variant="ghost" size="icon" className="absolute right-2 top-2 size-7" onClick={() => copy(descResult)}>
                    {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
                  </Button>
                  <div className="text-sm [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_p]:mb-2" dangerouslySetInnerHTML={{ __html: descResult }} />
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── SEO ── */}
        <TabsContent value="seo" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SEO Metadata Generator</CardTitle>
              <CardDescription>Generate meta title, description, and keywords for your product.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="sn">Product Name</Label>
                  <Input id="sn" value={seoName} onChange={(e) => setSeoName(e.target.value)} placeholder="Wireless Bluetooth Headphones" />
                </div>
                <div>
                  <Label htmlFor="sc">Category</Label>
                  <Input id="sc" value={seoCategory} onChange={(e) => setSeoCategory(e.target.value)} placeholder="Electronics" />
                </div>
              </div>
              <div>
                <Label htmlFor="sd">Product Description</Label>
                <Textarea id="sd" value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} placeholder="Describe the product briefly..." rows={3} />
              </div>
              <Button disabled={loading || !seoName} onClick={async () => {
                const res = await run(() => generateSeo(seoName, seoDesc, seoCategory));
                setSeoResult(res);
              }}>
                {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
                Generate SEO
              </Button>
              {seoResult ? (
                <div className="space-y-3 rounded-md border bg-muted/30 p-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Meta Title ({seoResult.metaTitle.length} chars)</Label>
                    <div className="flex items-start gap-2">
                      <p className="flex-1 text-sm font-medium">{seoResult.metaTitle}</p>
                      <Button variant="ghost" size="icon" className="size-7 shrink-0" onClick={() => copy(seoResult.metaTitle)}>
                        <Copy className="size-3" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Meta Description ({seoResult.metaDescription.length} chars)</Label>
                    <div className="flex items-start gap-2">
                      <p className="flex-1 text-sm">{seoResult.metaDescription}</p>
                      <Button variant="ghost" size="icon" className="size-7 shrink-0" onClick={() => copy(seoResult.metaDescription)}>
                        <Copy className="size-3" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Keywords</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {seoResult.keywords.split(",").map((k, i) => (
                        <Badge key={i} variant="secondary">{k.trim()}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Product Type ── */}
        <TabsContent value="product-type" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Type Field Generator</CardTitle>
              <CardDescription>Generate custom fields for a new product type.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="ptn">Product Type Name</Label>
                  <Input id="ptn" value={ptName} onChange={(e) => setPtName(e.target.value)} placeholder="Laptop" />
                </div>
                <div>
                  <Label htmlFor="ptd">Description</Label>
                  <Input id="ptd" value={ptDesc} onChange={(e) => setPtDesc(e.target.value)} placeholder="Portable computers" />
                </div>
              </div>
              <Button disabled={loading || !ptName} onClick={async () => {
                const res = await run(() => generateProductTypeFields(ptName, ptDesc));
                setPtResult(res);
              }}>
                {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
                Generate Fields
              </Button>
              {ptResult.length > 0 ? (
                <div className="space-y-2">
                  {ptResult.map((f, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-md border p-3 text-sm">
                      <Badge variant="outline" className="shrink-0 font-mono text-xs">{f.type}</Badge>
                      <div className="flex-1">
                        <span className="font-medium">{f.label}</span>
                        <span className="ml-2 font-mono text-xs text-muted-foreground">{f.name}</span>
                      </div>
                      {f.required ? <Badge className="shrink-0 text-xs">Required</Badge> : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Field Suggestions ── */}
        <TabsContent value="field-suggest" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Field Suggestions</CardTitle>
              <CardDescription>Get suggestions for additional fields on an existing product type.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="fst">Product Type Name</Label>
                <Input id="fst" value={fsType} onChange={(e) => setFsType(e.target.value)} placeholder="Smartphone" />
              </div>
              <div>
                <Label htmlFor="fse">Existing Fields (one per line: name:type)</Label>
                <Textarea id="fse" value={fsExisting} onChange={(e) => setFsExisting(e.target.value)} placeholder="screen_size:number&#10;color:text&#10;storage:select" rows={4} />
              </div>
              <Button disabled={loading || !fsType} onClick={async () => {
                const res = await run(() => suggestFields(fsExisting, fsType));
                setFsResult(res);
              }}>
                {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
                Suggest Fields
              </Button>
              {fsResult.length > 0 ? (
                <div className="space-y-2">
                  {fsResult.map((f, i) => (
                    <div key={i} className="rounded-md border p-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="shrink-0 font-mono text-xs">{f.type}</Badge>
                        <span className="text-sm font-medium">{f.label}</span>
                        <span className="font-mono text-xs text-muted-foreground">{f.name}</span>
                      </div>
                      {f.reason ? (
                        <p className="mt-1 text-xs text-muted-foreground">{f.reason}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Layout ── */}
        <TabsContent value="layout" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Layout Suggestion</CardTitle>
              <CardDescription>Get a suggested page layout for your product.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="ln">Product Name</Label>
                  <Input id="ln" value={layName} onChange={(e) => setLayName(e.target.value)} placeholder="Smart Watch Pro" />
                </div>
                <div>
                  <Label htmlFor="lc">Category</Label>
                  <Input id="lc" value={layCategory} onChange={(e) => setLayCategory(e.target.value)} placeholder="Wearables" />
                </div>
                <div>
                  <Label htmlFor="lt">Product Type</Label>
                  <Input id="lt" value={layType} onChange={(e) => setLayType(e.target.value)} placeholder="Smartwatch" />
                </div>
              </div>
              <Button disabled={loading || !layName} onClick={async () => {
                const res = await run(() => suggestLayout(layName, layCategory, layType));
                setLayResult(res);
              }}>
                {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
                Suggest Layout
              </Button>
              {layResult.length > 0 ? (
                <div className="space-y-2">
                  {layResult.map((b, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-md border p-3">
                      <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <Badge variant="secondary" className="font-mono text-xs">{b.blockType}</Badge>
                        {b.reason ? (
                          <p className="mt-1 text-xs text-muted-foreground">{b.reason}</p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
