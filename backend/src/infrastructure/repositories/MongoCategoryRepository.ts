import { ICategoryRepository } from '../../domain/repositories/ICategoryRepository';
import { CategoryRecord } from '../../domain/entities/Category';
import { CategoryModel } from '../database/models/CategoryModel';
import { toDomain, toDomainList } from './mapper';

export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export class MongoCategoryRepository implements ICategoryRepository {
  async create(data: { name: string; slug?: string; parentId?: string | null }) {
    const doc = await CategoryModel.create({ name: data.name, slug: data.slug ?? slugify(data.name), parentId: data.parentId ?? null });
    return toDomain<CategoryRecord>(doc.toObject()) as CategoryRecord;
  }
  async findAll(onlyActive = true) {
    return toDomainList<CategoryRecord>(await CategoryModel.find(onlyActive ? { isActive: true } : {}).sort({ name: 1 }).lean());
  }
  async findById(id: string) { return toDomain<CategoryRecord>(await CategoryModel.findById(id).lean()); }
  async findBySlug(slug: string) { return toDomain<CategoryRecord>(await CategoryModel.findOne({ slug }).lean()); }
  async update(id: string, patch: Partial<Pick<CategoryRecord, 'name' | 'slug' | 'parentId' | 'isActive'>>) {
    return toDomain<CategoryRecord>(await CategoryModel.findByIdAndUpdate(id, { $set: patch }, { new: true, runValidators: true }).lean());
  }
  async delete(id: string) {
    const res = await CategoryModel.deleteOne({ _id: id });
    return res.deletedCount === 1;
  }
}
