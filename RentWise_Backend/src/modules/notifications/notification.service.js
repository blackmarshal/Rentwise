import Notification from "./notification.model.js";
import { createRepository } from "../../database/repository.js";

export const notificationRepo = createRepository(Notification, "notifications");
