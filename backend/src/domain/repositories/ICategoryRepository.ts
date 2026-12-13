import { CategoryRecord } from '../entities/Category';

export interface ICategoryRepository {
  create(data: { name: string; slug?: string; parentId?: string | null }): Promise<CategoryRecord>;
  findAll(onlyActive?: boolean): Promise<CategoryRecord[]>;
  findById(id: string): Promise<CategoryRecord | null>;
  findBySlug(slug: string): Promise<CategoryRecord | null>;
  update(id: string, patch: Partial<Pick<CategoryRecord, 'name' | 'slug' | 'parentId' | 'isActive'>>): Promise<CategoryRecord | null>;
  delete(id: string): Promise<boolean>;
}
