import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import { createUploadSignature } from "../utils/cloudinary";

const router = Router();

router.post("/signature", requireAuth, requireRole("merchant"), (_req, res) =>
  res.send(createUploadSignature()),
);

export default router;
