import complaintService from "./complaint.service.js";
import { successResponse } from "../../utils/response.js";

export const listComplaints = async (req, res, next) => {
  try {
    const data = await complaintService.listComplaints(req.user.id, req.user.role);
    return successResponse(res, "Complaints fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getComplaint = async (req, res, next) => {
  try {
    const data = await complaintService.getComplaintById(
      req.params.id,
      req.user.id,
      req.user.role
    );
    return successResponse(res, "Complaint fetched", data);
  } catch (error) {
    next(error);
  }
};

export const createComplaint = async (req, res, next) => {
  try {
    const data = await complaintService.createComplaint(req.user.id, req.body);
    return successResponse(res, "Complaint submitted", data, 201);
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatus = async (req, res, next) => {
  try {
    const data = await complaintService.updateComplaintStatus(
      req.params.id,
      req.body,
      req.user.id,
      req.user.role
    );
    return successResponse(res, "Complaint updated", data);
  } catch (error) {
    next(error);
  }
};

export const deleteComplaint = async (req, res, next) => {
  try {
    const data = await complaintService.deleteComplaint(
      req.params.id,
      req.user.id,
      req.user.role
    );
    return successResponse(res, "Complaint deleted", data);
  } catch (error) {
    next(error);
  }
};
