import AppConfig from "./appConfig.model.js";
import { createRepository } from "../../database/repository.js";

export const appConfigRepo = createRepository(AppConfig, "app_configs");
