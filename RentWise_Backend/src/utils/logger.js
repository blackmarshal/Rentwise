import { ENV } from "../config/env.js";

const LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const currentLevel = LEVELS[ENV.LOG_LEVEL] ?? LEVELS.info;

const formatLog = (level, message, meta) => {
  const timestamp = new Date().toISOString();
  if (ENV.IS_PRODUCTION) {
    return JSON.stringify({
      timestamp,
      level,
      message,
      ...(meta && Object.keys(meta).length > 0 ? { meta } : {}),
    });
  }
  const suffix = meta && Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : "";
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${suffix}`;
};

export const logger = {
  error(message, meta) {
    if (currentLevel >= LEVELS.error) {
      console.error(formatLog("error", message, meta));
    }
  },
  warn(message, meta) {
    if (currentLevel >= LEVELS.warn) {
      console.warn(formatLog("warn", message, meta));
    }
  },
  info(message, meta) {
    if (currentLevel >= LEVELS.info) {
      console.log(formatLog("info", message, meta));
    }
  },
  debug(message, meta) {
    if (currentLevel >= LEVELS.debug) {
      console.log(formatLog("debug", message, meta));
    }
  },
};
