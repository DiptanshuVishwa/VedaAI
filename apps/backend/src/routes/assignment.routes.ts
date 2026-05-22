import { Router } from "express";
import {
  getAssignments,
  createAssignment,
  getAssignmentById,
  regenerateAssignment,
  deleteAssignment,
  downloadPdf,
} from "../controllers/assignment.controller";

const router: Router = Router();

router.get("/assignments", getAssignments);
router.post("/assignments", createAssignment);
router.get("/assignments/:id", getAssignmentById);
router.post("/generate/:id", regenerateAssignment);
router.delete("/assignments/:id", deleteAssignment);
router.get("/pdf/:id", downloadPdf);

export default router;
