export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  isActive: boolean;
}
