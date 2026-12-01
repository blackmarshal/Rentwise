import express from "express";
import { protect } from "../../middlewares/auth.middleware.js";
import {
  createComplaint,
  deleteComplaint,
  getComplaint,
  listComplaints,
  updateComplaintStatus,
} from "./complaint.controller.js";

const complaintRouter = express.Router();

complaintRouter.get("/", protect, listComplaints);
complaintRouter.get("/:id", protect, getComplaint);
complaintRouter.post("/", protect, createComplaint);
complaintRouter.patch("/:id/status", protect, updateComplaintStatus);
complaintRouter.delete("/:id", protect, deleteComplaint);

export default complaintRouter;
