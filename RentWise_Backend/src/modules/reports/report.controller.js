import reportService from "./report.service.js";
import { successResponse } from "../../utils/response.js";

export const submitReport = async (req, res, next) => {
  try {
    const data = await reportService.createReport(req.user.id, req.body);
    return successResponse(res, "Report submitted for review", data, 201);
  } catch (error) {
    next(error);
  }
};

export const listMyReports = async (req, res, next) => {
  try {
    const data = await reportService.listMyReports(req.user.id);
    return successResponse(res, "Reports fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getSummaryReport = async (req, res, next) => {
  try {
    const data = await reportService.getFinancialSummaryReport();
    return successResponse(res, "Summary report generated", data);
  } catch (error) {
    next(error);
  }
};
