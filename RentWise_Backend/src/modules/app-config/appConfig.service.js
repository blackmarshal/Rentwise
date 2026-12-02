import { AppError } from "../../utils/errors.js";
import { appConfigRepo } from "./appConfig.repository.js";
import {
  validatePlatformParam,
  validateUpsertAppConfig,
} from "./appConfig.validation.js";

const DEFAULT_STORE_URLS = {
  android: "https://play.google.com/store/apps/details?id=com.rentwise_mobileapp",
  ios: "https://apps.apple.com/app/rentwise/id000000000",
  all: "https://rentwise.in/download",
};

/**
 * Parses a version string like "1.0", "1.2.3", or "v1.2.3-rc1" into [major, minor, patch].
 */
export const parseSemver = (version) => {
  const cleaned = String(version || "0.0.0")
    .trim()
    .replace(/^v/i, "")
    .split("-")[0];
  const parts = cleaned.split(".").map((n) => {
    const parsed = Number.parseInt(n, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  });
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
};

/**
 * Returns -1 if a < b, 0 if a === b, 1 if a > b.
 */
export const compareVersions = (a, b) => {
  const va = parseSemver(a);
  const vb = parseSemver(b);
  for (let i = 0; i < 3; i += 1) {
    if (va[i] < vb[i]) return -1;
    if (va[i] > vb[i]) return 1;
  }
  return 0;
};

const evaluateUpdateRequirement = (config, currentVersion, currentBuildNumber) => {
  if (!config || config.isActive === false) {
    return {
      updateAvailable: false,
      forceUpdate: false,
    };
  }

  const normalizedBuild = Number(currentBuildNumber);
  const hasBuild = Number.isFinite(normalizedBuild) && normalizedBuild > 0;

  const cmpLatest = compareVersions(currentVersion, config.latestVersion);
  const isBelowLatestVersion = cmpLatest < 0;
  const isBelowLatestBuild =
    cmpLatest === 0 &&
    hasBuild &&
    Number(config.latestBuildNumber || 1) > normalizedBuild;

  const cmpMin = compareVersions(currentVersion, config.minSupportedVersion);
  const isBelowMinVersion = cmpMin < 0;
  const isBelowMinBuild =
    cmpMin === 0 &&
    hasBuild &&
    Number(config.minSupportedBuildNumber || 1) > normalizedBuild;

  const forceByMinVersion = isBelowMinVersion || isBelowMinBuild;
  const updateAvailable = isBelowLatestVersion || isBelowLatestBuild || forceByMinVersion;
  const forceUpdate =
    forceByMinVersion || (Boolean(config.forceUpdate) && updateAvailable);

  return {
    updateAvailable,
    forceUpdate,
  };
};

const findEffectiveConfig = async (platform) => {
  const specific = await appConfigRepo.findOne({ platform });
  if (specific) return specific;
  if (platform !== "all") {
    return appConfigRepo.findOne({ platform: "all" });
  }
  return null;
};

const checkAppUpdate = async ({
  platform = "android",
  version = "1.0.0",
  buildNumber = 1,
} = {}) => {
  const normalizedPlatform = validatePlatformParam(platform);
  const currentVersion = String(version || "1.0.0").trim() || "1.0.0";
  const currentBuildNumber = Math.max(1, Number.parseInt(buildNumber, 10) || 1);

  const config = await findEffectiveConfig(normalizedPlatform);
  if (!config) {
    return {
      platform: normalizedPlatform,
      isActive: false,
      currentVersion,
      currentBuildNumber,
      latestVersion: currentVersion,
      latestBuildNumber: currentBuildNumber,
      minSupportedVersion: currentVersion,
      minSupportedBuildNumber: currentBuildNumber,
      updateAvailable: false,
      forceUpdate: false,
      title: "Up to date",
      message: "You are using the latest version of RentWise.",
      releaseNotes: [],
      updateUrl: DEFAULT_STORE_URLS[normalizedPlatform] || "",
      updateButtonLabel: "Update Now",
      laterButtonLabel: "Later",
      remindIntervalHours: 24,
    };
  }

  const { updateAvailable, forceUpdate } = evaluateUpdateRequirement(
    config,
    currentVersion,
    currentBuildNumber
  );

  return {
    id: config.id,
    platform: config.platform,
    isActive: Boolean(config.isActive),
    currentVersion,
    currentBuildNumber,
    latestVersion: config.latestVersion,
    latestBuildNumber: Number(config.latestBuildNumber || 1),
    minSupportedVersion: config.minSupportedVersion,
    minSupportedBuildNumber: Number(config.minSupportedBuildNumber || 1),
    updateAvailable,
    forceUpdate,
    title:
      config.title ||
      (forceUpdate ? "Update Required" : "New Update Available"),
    message:
      config.message ||
      (forceUpdate
        ? "Please update RentWise to the latest version to continue using the app."
        : "A newer version of RentWise is available with improvements and bug fixes."),
    releaseNotes: Array.isArray(config.releaseNotes) ? config.releaseNotes : [],
    updateUrl: config.updateUrl || DEFAULT_STORE_URLS[normalizedPlatform] || "",
    updateButtonLabel: config.updateButtonLabel || "Update Now",
    laterButtonLabel: config.laterButtonLabel || "Later",
    remindIntervalHours: Number(config.remindIntervalHours ?? 24),
    updatedAt: config.updatedAt,
  };
};

const listConfigs = async () => {
  const configs = await appConfigRepo.find({}, { sort: { platform: 1 } });
  return { configs };
};

const getConfigByPlatform = async (platform) => {
  const normalized = validatePlatformParam(platform);
  const config = await appConfigRepo.findOne({ platform: normalized });
  if (!config) {
    throw new AppError(
      `App config not found for platform: ${normalized}`,
      404,
      "APP_CONFIG_NOT_FOUND"
    );
  }
  return config;
};

const upsertConfig = async (platform, body, adminId = "admin", { isPartial = false } = {}) => {
  const normalized = validatePlatformParam(platform);
  const clean = validateUpsertAppConfig(body, { isPartial });

  const existing = await appConfigRepo.findOne({ platform: normalized });
  const nextLatest = clean.latestVersion ?? existing?.latestVersion ?? "1.0.0";
  const nextMin = clean.minSupportedVersion ?? existing?.minSupportedVersion ?? "1.0.0";

  if (compareVersions(nextMin, nextLatest) > 0) {
    throw new AppError(
      "minSupportedVersion cannot be higher than latestVersion",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (existing) {
    return appConfigRepo.updateById(existing.id, {
      ...clean,
      updatedBy: String(adminId),
    });
  }

  return appConfigRepo.create({
    id: `app-config-${normalized}`,
    platform: normalized,
    isActive: clean.isActive ?? true,
    latestVersion: nextLatest,
    latestBuildNumber: clean.latestBuildNumber ?? 1,
    minSupportedVersion: nextMin,
    minSupportedBuildNumber: clean.minSupportedBuildNumber ?? 1,
    forceUpdate: clean.forceUpdate ?? false,
    title: clean.title ?? "New Update Available",
    message:
      clean.message ??
      "A newer version of RentWise is available with performance improvements and bug fixes.",
    releaseNotes: clean.releaseNotes ?? [],
    updateUrl: clean.updateUrl ?? DEFAULT_STORE_URLS[normalized] ?? "",
    updateButtonLabel: clean.updateButtonLabel ?? "Update Now",
    laterButtonLabel: clean.laterButtonLabel ?? "Later",
    remindIntervalHours: clean.remindIntervalHours ?? 24,
    updatedBy: String(adminId),
  });
};

export default {
  checkAppUpdate,
  listConfigs,
  getConfigByPlatform,
  upsertConfig,
};
