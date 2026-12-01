import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import {
  downloadAgreement,
  getAgreement,
  listAgreements,
  signAgreement,
} from "./agreement.controller.js";

const agreementRouter = express.Router();

agreementRouter.get("/", protect, listAgreements);
agreementRouter.get("/:id", protect, getAgreement);
agreementRouter.post("/sign", protect, signAgreement);
agreementRouter.get("/:id/download", protect, downloadAgreement);

export default agreementRouter;
