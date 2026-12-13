import { Router } from 'express';
import { CategoryService } from '../../../application/services/CategoryService';
import { asyncHandler } from '../middleware/errorHandler';

export function createCategoryRouter(categoryService: CategoryService): Router {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const includeInactive = req.query.includeInactive === 'true';
      const categories = await categoryService.list(!includeInactive);
      res.json({ success: true, data: categories });
    })
  );

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const category = await categoryService.getById(String(req.params.id));
      res.json({ success: true, data: category });
    })
  );

  return router;
}
