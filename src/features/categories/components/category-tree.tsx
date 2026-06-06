"use client";

import { useState } from "react";
import { ChevronRight, ChevronDown, Folder, FolderOpen } from "lucide-react";
import type { CategoryNode } from "../types";
import { cn } from "@/lib/utils";
import { EditCategoryButton } from "./edit-category-button";
import { DeleteCategoryButton } from "./delete-category-button";

export function CategoryTree({ nodes }: { nodes: CategoryNode[] }) {
  return (
    <div className="space-y-1">
      {nodes.map((node) => (
        <CategoryTreeNode key={node.id} node={node} depth={0} />
      ))}
    </div>
  );
}

function CategoryTreeNode({
  node,
  depth,
}: {
  node: CategoryNode;
  depth: number;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children.length > 0;

  return (
    <div>
      <div
        className={cn(
          "group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent cursor-pointer",
          depth > 0 && "ml-6",
        )}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {hasChildren ? (
          expanded ? (
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          )
        ) : (
          <span className="size-4" />
        )}
        {expanded || !hasChildren ? (
          <FolderOpen className="size-4 shrink-0 text-amber-500" />
        ) : (
          <Folder className="size-4 shrink-0 text-amber-500" />
        )}
        <span className="font-medium">{node.name}</span>
        <span className="text-xs text-muted-foreground">
          ({node.productCount ?? 0})
        </span>
        {!node.isActive ? (
          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
            disabled
          </span>
        ) : null}
        <div className="ml-auto flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
          <EditCategoryButton
            id={node.id}
            name={node.name}
            description={node.description}
            isActive={node.isActive}
          />
          <DeleteCategoryButton id={node.id} />
        </div>
      </div>
      {hasChildren && expanded ? (
        <div>
          {node.children.map((child) => (
            <CategoryTreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
