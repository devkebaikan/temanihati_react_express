import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  handleGetMyInvoiceById,
  handleListMyInvoices,
  handleUploadPaymentProof,
} from "./invoices.controller";
import { uploadProofSchema } from "./invoices.schema";

export const invoicesRouter = Router();

invoicesRouter.use(requireAuth);
invoicesRouter.get("/mine", handleListMyInvoices);
invoicesRouter.get("/:id", handleGetMyInvoiceById);
invoicesRouter.post(
  "/:id/proof",
  validateBody(uploadProofSchema),
  handleUploadPaymentProof,
);
