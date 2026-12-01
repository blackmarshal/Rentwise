import agreementService from "./agreement.service.js";
import { successResponse } from "../../utils/response.js";

export const listAgreements = async (req, res, next) => {
  try {
    const data = await agreementService.listMyAgreements(req.user.id);
    return successResponse(res, "Agreements fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getAgreement = async (req, res, next) => {
  try {
    const data = await agreementService.getAgreementById(req.params.id, req.user);
    return successResponse(res, "Agreement fetched", data);
  } catch (error) {
    next(error);
  }
};

export const signAgreement = async (req, res, next) => {
  try {
    const ip = req.ip || req.headers["x-forwarded-for"] || "127.0.0.1";
    const data = await agreementService.signAgreement(req.user.id, req.body, String(ip), req.user);
    return successResponse(res, "Agreement signed successfully", data);
  } catch (error) {
    next(error);
  }
};

export const downloadAgreement = async (req, res, next) => {
  try {
    const doc = await agreementService.downloadAgreement(req.params.id, req.user);
    if (req.query.format === "html") {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${doc.filename}"`);
      return res.send(doc.html);
    }
    return successResponse(res, "Agreement document generated", doc);
  } catch (error) {
    next(error);
  }
};
