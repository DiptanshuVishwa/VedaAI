import { Request, Response } from "express";
import { CreateAssignmentSchema } from "../validators/assignment.validator";
import { AssignmentModel } from "../models/Assignment";
import { GeneratedPaperModel } from "../models/GeneratedPaper";
import { addAssignmentToQueue } from "../queues/assignment.queue";
import { socketManager } from "../sockets/socket.manager";
import fs from "fs";
import path from "path";

// GET /api/assignments - Fetch all assignments (with option to search/filter)
export const getAssignments = async (req: Request, res: Response) => {
  try {
    const { search, subject } = req.query;
    const query: any = {};

    if (search) {
      query.title = { $regex: search as string, $options: "i" };
    }

    if (subject) {
      query.subject = subject as string;
    }

    const assignments = await AssignmentModel.find(query).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, assignments });
  } catch (error: any) {
    console.error("❌ Error fetching assignments:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// POST /api/assignments - Create Assignment & queue job
export const createAssignment = async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validatedData = CreateAssignmentSchema.parse(req.body);

    // Save initial Assignment structure in MongoDB
    const assignment = new AssignmentModel({
      title: validatedData.title,
      subject: validatedData.subject,
      class: validatedData.class,
      dueDate: validatedData.dueDate,
      instructions: validatedData.instructions || "",
      questionConfig: validatedData.questionConfig,
      status: "queued",
      fileUrl: validatedData.fileUrl || "",
      fileName: validatedData.fileName || "",
    });

    await assignment.save();

    // Broadcast queued state
    socketManager.emitProgress(assignment.id, "generation:queued", {
      progress: 0,
      message: "Assignment queued for creation...",
    });

    // Enqueue background processing job
    await addAssignmentToQueue(assignment.id, validatedData);

    return res.status(201).json({
      success: true,
      message: "Assignment created and queued successfully",
      assignment,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: error.errors.map((e: any) => ({
          field: e.path.join("."),
          message: e.message,
        })),
      });
    }
    console.error("❌ Error creating assignment:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// GET /api/assignments/:id - Fetch generated assignment & paper details
export const getAssignmentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const assignment = await AssignmentModel.findById(id);

    if (!assignment) {
      return res.status(404).json({ success: false, error: "Assignment not found" });
    }

    if (assignment.status === "completed") {
      const paper = await GeneratedPaperModel.findOne({ assignmentId: id });
      return res.status(200).json({
        success: true,
        assignment,
        paper,
      });
    }

    return res.status(200).json({
      success: true,
      assignment,
      paper: null,
    });
  } catch (error: any) {
    console.error(`❌ Error fetching assignment ${req.params.id}:`, error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// POST /api/generate/:id - Regenerate Assignment (re-queues job)
export const regenerateAssignment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const assignment = await AssignmentModel.findById(id);

    if (!assignment) {
      return res.status(404).json({ success: false, error: "Assignment not found" });
    }

    // Reset status to queued
    assignment.status = "queued";
    await assignment.save();

    // Clean up old paper structure if any
    await GeneratedPaperModel.deleteOne({ assignmentId: id });

    // Clean up old PDF file if it exists
    const pdfPath = path.join(process.cwd(), "uploads", "pdfs", `${id}.pdf`);
    if (fs.existsSync(pdfPath)) {
      fs.unlinkSync(pdfPath);
    }

    // Emit queued update
    socketManager.emitProgress(id, "generation:queued", {
      progress: 0,
      message: "Regeneration requested, job queued...",
    });

    // Re-queue
    await addAssignmentToQueue(id, {
      title: assignment.title,
      subject: assignment.subject,
      class: assignment.class,
      dueDate: assignment.dueDate,
      questionConfig: assignment.questionConfig,
      instructions: assignment.instructions,
      fileUrl: assignment.fileUrl,
      fileName: assignment.fileName,
    });

    return res.status(200).json({
      success: true,
      message: "Assignment queued for regeneration successfully",
      assignment,
    });
  } catch (error: any) {
    console.error(`❌ Error regenerating assignment ${req.params.id}:`, error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// DELETE /api/assignments/:id - Delete assignment
export const deleteAssignment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const assignment = await AssignmentModel.findById(id);

    if (!assignment) {
      return res.status(404).json({ success: false, error: "Assignment not found" });
    }

    await AssignmentModel.findByIdAndDelete(id);
    await GeneratedPaperModel.deleteOne({ assignmentId: id });

    // Remove local PDF file if exists
    const pdfPath = path.join(process.cwd(), "uploads", "pdfs", `${id}.pdf`);
    if (fs.existsSync(pdfPath)) {
      fs.unlinkSync(pdfPath);
    }

    return res.status(200).json({ success: true, message: "Assignment deleted successfully" });
  } catch (error: any) {
    console.error(`❌ Error deleting assignment ${req.params.id}:`, error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

// GET /api/pdf/:id - Download generated PDF file
export const downloadPdf = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const filePath = path.join(process.cwd(), "uploads", "pdfs", `${id}.pdf`);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: "PDF not found. The assignment might not be fully generated yet.",
      });
    }

    // Set standard download headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="vedaai-assessment-${id}.pdf"`);

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error: any) {
    console.error(`❌ Error streaming PDF ${req.params.id}:`, error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
