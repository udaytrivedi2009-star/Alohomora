const REF_KEYS = ['userId', 'vendorId', 'categoryId', 'parentId', 'customerId', 'productId'];

/** Converts a lean Mongo document into a plain domain record (ObjectIds -> strings, _id -> id). */
export function toDomain<T>(doc: any): T | null {
  if (!doc) return null;
  const { _id, __v, ...rest } = doc;
  const out: any = { id: String(_id), ...rest };
  for (const k of REF_KEYS) if (out[k]) out[k] = String(out[k]);
  if (Array.isArray(out.items)) {
    out.items = out.items.map((i: any) => ({ ...i, productId: String(i.productId), vendorId: String(i.vendorId) }));
  }
  return out as T;
}

export function toDomainList<T>(docs: any[]): T[] {
  return docs.map((d) => toDomain<T>(d) as T);
}

export function pageArgs(page = 1, limit = 20) {
  const l = Math.min(Math.max(limit, 1), 100);
  const p = Math.max(page, 1);
  return { skip: (p - 1) * l, limit: l };
}
