import Complaint from "./complaint.model.js";
import { createRepository } from "../../database/repository.js";

export const complaintRepo = createRepository(Complaint, "complaints");
