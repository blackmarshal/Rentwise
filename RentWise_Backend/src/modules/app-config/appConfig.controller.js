import appConfigService from "./appConfig.service.js";
import { successResponse } from "../../utils/response.js";

export const checkUpdate = async (req, res, next) => {
  try {
    const data = await appConfigService.checkAppUpdate({
      platform: req.query.platform || "android",
      version: req.query.version || "1.0.0",
      buildNumber: req.query.buildNumber || 1,
    });
    return successResponse(res, "App update config fetched", data);
  } catch (error) {
    next(error);
  }
};

export const listAppConfigs = async (req, res, next) => {
  try {
    const data = await appConfigService.listConfigs();
    return successResponse(res, "App configs fetched", data);
  } catch (error) {
    next(error);
  }
};

export const getAppConfig = async (req, res, next) => {
  try {
    const data = await appConfigService.getConfigByPlatform(req.params.platform);
    return successResponse(res, "App config fetched", data);
  } catch (error) {
    next(error);
  }
};

export const putAppConfig = async (req, res, next) => {
  try {
    const data = await appConfigService.upsertConfig(
      req.params.platform,
      req.body,
      req.user?.id,
      { isPartial: false }
    );
    return successResponse(res, "App config saved", data);
  } catch (error) {
    next(error);
  }
};

export const patchAppConfig = async (req, res, next) => {
  try {
    const data = await appConfigService.upsertConfig(
      req.params.platform,
      req.body,
      req.user?.id,
      { isPartial: true }
    );
    return successResponse(res, "App config updated", data);
  } catch (error) {
    next(error);
  }
};
