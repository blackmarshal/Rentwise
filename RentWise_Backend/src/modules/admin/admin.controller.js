import adminService from "./admin.service.js";
import { successResponse } from "../../utils/response.js";

export const getDashboard = async (req, res, next) => {
  try {
    const data = await adminService.getDashboardStats();
    return successResponse(res, "Admin dashboard stats fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const data = await adminService.listUsers();
    return successResponse(res, "Users fetched", data);
  } catch (error) {
    next(error);
  }
};

export const verifyUser = async (req, res, next) => {
  try {
    const data = await adminService.setUserVerification(req.params.id, req.body.verified);
    return successResponse(res, "User verification updated", data);
  } catch (error) {
    next(error);
  }
};

export const getProperties = async (req, res, next) => {
  try {
    const data = await adminService.listProperties();
    return successResponse(res, "Properties fetched", data);
  } catch (error) {
    next(error);
  }
};

export const verifyProperty = async (req, res, next) => {
  try {
    const data = await adminService.setPropertyVerification(req.params.id, req.body.verified);
    return successResponse(res, "Property verification updated", data);
  } catch (error) {
    next(error);
  }
};

export const getComplaints = async (req, res, next) => {
  try {
    const data = await adminService.listComplaints();
    return successResponse(res, "Complaints fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const data = await adminService.listReports();
    return successResponse(res, "Reports fetched", data);
  } catch (error) {
    next(error);
  }
};

export const resolveReport = async (req, res, next) => {
  try {
    const data = await adminService.resolveReport(req.params.id, req.body);
    return successResponse(res, "Report resolved", data);
  } catch (error) {
    next(error);
  }
};
