"use client";

import Link from "next/link";
import { Plus, FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deletePage, seedDefaultPages } from "../actions";
import { useRouter } from "next/navigation";
import type { CmsPage } from "../types";

interface PageListProps {
  pages: CmsPage[];
}

export function PageList({ pages }: PageListProps) {
  const router = useRouter();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="size-5 text-muted-foreground" />
          <h1 className="text-2xl font-semibold tracking-tight">CMS Pages</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await seedDefaultPages();
              router.refresh();
            }}
          >
            Create Default Pages
          </Button>
          <Button asChild>
            <Link href="/cms/new">
              <Plus className="mr-2 size-4" />
              New Page
            </Link>
          </Button>
        </div>
      </div>

      {pages.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16 text-center">
          <FileText className="mb-4 size-12 text-muted-foreground" />
          <p className="text-lg font-medium">No pages yet</p>
          <p className="text-sm text-muted-foreground">
            Create your first CMS page.
          </p>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pages.map((page) => (
                <TableRow key={page.id}>
                  <TableCell className="font-medium">{page.title}</TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">
                    /{page.slug}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        page.status === "published" ? "default" : "secondary"
                      }
                    >
                      {page.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/cms/${page.id}`}>Edit</Link>
                      </Button>
                      {page.status === "published" ? (
                        <Button variant="outline" size="sm" asChild>
                          <a
                            href={`/${page.slug}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <ExternalLink className="mr-1 size-3" />
                            View
                          </a>
                        </Button>
                      ) : null}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive"
                        onClick={async () => {
                          if (confirm("Delete this page?")) {
                            await deletePage(page.id);
                            router.refresh();
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
