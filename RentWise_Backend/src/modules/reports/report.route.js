import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import {
  getSummaryReport,
  listMyReports,
  submitReport,
} from "./report.controller.js";

const reportRouter = express.Router();

reportRouter.post("/", protect, submitReport);
reportRouter.get("/mine", protect, listMyReports);
reportRouter.get("/summary", protect, getSummaryReport);

export default reportRouter;
