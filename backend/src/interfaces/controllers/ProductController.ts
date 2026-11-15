import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../../application/services/ProductService';
import { AppError } from '../../application/errors/AppError';
import { ProductStatus } from '../../domain/entities/Product';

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
      const { category, vendorId, search, status } = req.query;
      const validStatus =
        typeof status === 'string' && ['active', 'draft', 'out_of_stock'].includes(status)
          ? (status as ProductStatus)
          : undefined;

      const products = await this.productService.getAllProducts({
        category: typeof category === 'string' ? category : undefined,
        vendorId: typeof vendorId === 'string' ? vendorId : undefined,
        search: typeof search === 'string' ? search : undefined,
        status: validStatus,
      });
      res.status(200).json({ products });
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



