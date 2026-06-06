export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  ordinal: number;
  parentId: string | null;
  children: CategoryNode[];
  productCount?: number;
}
