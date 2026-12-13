import { CategoryRecord } from '../../domain/entities/Category';
import { ICategoryRepository } from '../../domain/repositories/ICategoryRepository';
import { BadRequestError, ConflictError, NotFoundError } from '../errors/AppError';

export class CategoryService {
  constructor(private readonly categories: ICategoryRepository) {}

  async list(onlyActive = true): Promise<CategoryRecord[]> {
    return this.categories.findAll(onlyActive);
  }

  async getById(id: string): Promise<CategoryRecord> {
    const cat = await this.categories.findById(id);
    if (!cat) throw new NotFoundError('Category not found');
    return cat;
  }

  async create(input: { name: string; slug?: string; parentId?: string | null }): Promise<CategoryRecord> {
    const name = (input.name ?? '').trim();
    if (name.length < 2 || name.length > 60) {
      throw new BadRequestError('Category name must be 2-60 characters');
    }
    if (input.slug) {
      const existing = await this.categories.findBySlug(input.slug.toLowerCase().trim());
      if (existing) throw new ConflictError('Category slug already exists');
    }
    return this.categories.create({ name, slug: input.slug, parentId: input.parentId ?? null });
  }

  async update(
    id: string,
    patch: Partial<Pick<CategoryRecord, 'name' | 'slug' | 'parentId' | 'isActive'>>
  ): Promise<CategoryRecord> {
    const updated = await this.categories.update(id, patch);
    if (!updated) throw new NotFoundError('Category not found');
    return updated;
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.categories.delete(id);
    if (!deleted) throw new NotFoundError('Category not found');
  }
}
