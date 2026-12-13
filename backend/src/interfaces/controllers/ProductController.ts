import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../../application/services/ProductService';
import { AppError } from '../../application/errors/AppError';
import { ProductStatus, } from '../../domain/entities/Product';
import type { SortableField, SortOrder } from '../../domain/repositories/IProductRepository';
// Ensure Express Request augmentation (req.user) is included in this compilation unit
import '../../interfaces/middleware/auth';

export class ProductController {
  constructor(private readonly productService: ProductService) {}

  private getParamId(req: Request): string {
    const id = req.params.id;
    if (typeof id === 'string') {
      return id;
    }
    if (Array.isArray(id) && id.length > 0) {
      return id[0];
    }
    throw new AppError(400, 'Invalid product ID parameter');
  }

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const product = await this.productService.createProduct(req.user.id, req.body);
      res.status(201).json({ product });
    } catch (error) {
      next(error);
    }
  };

  getMyListings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const products = await this.productService.getVendorProducts(req.user.id);
      res.status(200).json({ products });
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { category, vendorId, search, status, minPrice, maxPrice, sortBy, order, page, limit } = req.query;

      const validStatus =
        typeof status === 'string' && ['active', 'draft', 'out_of_stock'].includes(status)
          ? (status as ProductStatus)
          : undefined;

      const allowedSortFields: SortableField[] = ['price', 'createdAt', 'name', 'stock'];
      const validSortBy =
        typeof sortBy === 'string' && allowedSortFields.includes(sortBy as SortableField)
          ? (sortBy as SortableField)
          : undefined;

      const validOrder =
        typeof order === 'string' && ['asc', 'desc'].includes(order)
          ? (order as SortOrder)
          : undefined;

      // Week 3: Price range validation
const parsePrice = (value: unknown, field: string): number | undefined => {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string' || value.trim() === '') {
    throw new AppError(400, `${field} must be a valid number`);
  }

  const price = Number(value);

  if (!Number.isFinite(price) || price < 0) {
    throw new AppError(400, `${field} must be a non-negative number`);
  }

  return price;
};

const parsedMinPrice = parsePrice(minPrice, 'minPrice');
const parsedMaxPrice = parsePrice(maxPrice, 'maxPrice');

if (
  parsedMinPrice !== undefined &&
  parsedMaxPrice !== undefined &&
  parsedMinPrice > parsedMaxPrice
) {
  throw new AppError(400, 'minPrice cannot be greater than maxPrice');
}

// Week 3: Vendor ID validation
if (
  vendorId !== undefined &&
  (
    typeof vendorId !== 'string' ||
    !/^[a-fA-F0-9]{24}$/.test(vendorId)
  )
) {
  throw new AppError(400, 'Invalid vendor ID');
}
      const parsedMinPrice = typeof minPrice === 'string' ? Number(minPrice) : undefined;
      const parsedMaxPrice = typeof maxPrice === 'string' ? Number(maxPrice) : undefined;
      const parsedPage = typeof page === 'string' ? Math.max(1, parseInt(page, 10)) : undefined;
      const parsedLimit =
        typeof limit === 'string' ? Math.min(100, Math.max(1, parseInt(limit, 10))) : undefined;

      const result = await this.productService.getAllProducts({
        category: typeof category === 'string' ? category : undefined,
        vendorId: typeof vendorId === 'string' ? vendorId : undefined,
        search: typeof search === 'string' ? search : undefined,
        status: validStatus,
        minPrice: Number.isFinite(parsedMinPrice) ? parsedMinPrice : undefined,
        maxPrice: Number.isFinite(parsedMaxPrice) ? parsedMaxPrice : undefined,
        sortBy: validSortBy,
        order: validOrder,
        page: parsedPage,
        limit: parsedLimit,
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getCategories = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.productService.getCategories();
      res.status(200).json({ categories });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = this.getParamId(req);
      const product = await this.productService.getProductById(id);
      res.status(200).json({ product });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const id = this.getParamId(req);
      const product = await this.productService.updateProduct(
        id,
        req.user.id,
        req.body
      );
      res.status(200).json({ product });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError(401, 'Unauthorized: authentication required');
      }
      const id = this.getParamId(req);
      await this.productService.deleteProduct(id, req.user.id);
      res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
      next(error);
    }
  };
}



