import { IVendorProfileRepository } from '../../domain/repositories/IVendorProfileRepository';
import { VendorProfileRecord, VendorStatus } from '../../domain/entities/VendorProfile';
import { VendorProfileModel } from '../database/models/VendorProfileModel';
import { toDomain, toDomainList } from './mapper';

export class MongoVendorProfileRepository implements IVendorProfileRepository {
  async create(data: Omit<VendorProfileRecord, 'id' | 'status' | 'createdAt'>) {
    const doc = await VendorProfileModel.create(data); // status defaults to "pending"
    return toDomain<VendorProfileRecord>(doc.toObject()) as VendorProfileRecord;
  }
  async findByUserId(userId: string) { return toDomain<VendorProfileRecord>(await VendorProfileModel.findOne({ userId }).lean()); }
  async findByUserIds(userIds: string[]) {
    if (userIds.length === 0) return [];
    return toDomainList<VendorProfileRecord>(await VendorProfileModel.find({ userId: { $in: userIds } }).lean());
  }
  async findByStatus(status: VendorStatus) {
    return toDomainList<VendorProfileRecord>(await VendorProfileModel.find({ status }).sort({ createdAt: -1 }).lean());
  }
  async listAll() {
    return toDomainList<VendorProfileRecord>(await VendorProfileModel.find().sort({ createdAt: -1 }).lean());
  }
  async update(userId: string, patch: Partial<Pick<VendorProfileRecord, 'storeName' | 'description' | 'logoUrl' | 'phone' | 'address'>>): Promise<VendorProfileRecord | null> {
    return toDomain<VendorProfileRecord>(
      await VendorProfileModel.findOneAndUpdate({ userId }, { $set: patch }, { new: true, runValidators: true }).lean());
  }
  private setStatus(userId: string, status: VendorStatus) {
    return VendorProfileModel.findOneAndUpdate({ userId }, { status }, { new: true }).lean();
  }
  async approve(userId: string) { return toDomain<VendorProfileRecord>(await this.setStatus(userId, 'approved')); }
  async suspend(userId: string) { return toDomain<VendorProfileRecord>(await this.setStatus(userId, 'suspended')); }
  async isApproved(userId: string) { return (await VendorProfileModel.exists({ userId, status: 'approved' })) !== null; }
}
