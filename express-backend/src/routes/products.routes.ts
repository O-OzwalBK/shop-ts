import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../middleware/errorHandler";
import {
  listProductsQuerySchema,
  slugParamSchema,
  createProductSchema,
  updateProductSchema,
  productIdParamSchema,
} from "@catalog/shared";
import {
  listProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/products.controller";
import { requireRole } from "../middleware/role";

const router = Router();

router.get(
  "/",
  validate(listProductsQuerySchema, "query"),
  asyncHandler(listProducts),
);
router.get(
  "/:slug",
  validate(slugParamSchema, "params"),
  asyncHandler(getProductBySlug),
);

// Protected Admin Mutation Routes
router.post(
  "/",
  requireAuth,
  requireRole("merchant"),
  validate(createProductSchema),
  asyncHandler(createProduct),
);

router.patch(
  "/:productId",
  requireAuth,
  requireRole("merchant"),
  validate(productIdParamSchema, "params"),
  validate(updateProductSchema),
  asyncHandler(updateProduct),
);

router.delete(
  "/:productId",
  requireAuth,
  requireRole("merchant"),
  validate(productIdParamSchema, "params"),
  asyncHandler(deleteProduct),
);
export default router;
