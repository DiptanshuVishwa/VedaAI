import { Worker, Job } from "bullmq";
import { redisConnection } from "../config/redis";
import { AssignmentModel } from "../models/Assignment";
import { GeneratedPaperModel } from "../models/GeneratedPaper";
import { generateAssessmentPaper } from "../services/gemini.service";
import { generatePdfFile } from "../services/pdf.service";
import { socketManager } from "../sockets/socket.manager";

export const initAssignmentWorker = (): Worker => {
  const worker = new Worker(
    "generate-assignment",
    async (job: Job) => {
      const { assignmentId, payload } = job.data;
      console.log(`👷 Worker started processing job: ${job.id} for assignment: ${assignmentId}`);

      try {
        // 1. UPDATE STATE: started (progress 10%)
        await AssignmentModel.findByIdAndUpdate(assignmentId, { status: "started" });
        socketManager.emitProgress(assignmentId, "generation:started", {
          progress: 10,
          message: "Setting up AI parameters...",
        });

        // 2. UPDATE STATE: processing (progress 30%)
        await AssignmentModel.findByIdAndUpdate(assignmentId, { status: "processing" });
        socketManager.emitProgress(assignmentId, "generation:processing", {
          progress: 30,
          message: "Generating assessment questions with Gemini 2.5 Flash...",
        });

        const paperData = await generateAssessmentPaper({
          title: payload.title,
          subject: payload.subject,
          class: payload.class,
          dueDate: payload.dueDate,
          questionConfig: payload.questionConfig,
          instructions: payload.instructions,
          fileUrl: payload.fileUrl,
          fileName: payload.fileName,
        });

        // 3. UPDATE STATE: structuring (progress 60%)
        await AssignmentModel.findByIdAndUpdate(assignmentId, { status: "structuring" });
        socketManager.emitProgress(assignmentId, "generation:structuring", {
          progress: 60,
          message: "Validating exam hierarchy and structured JSON schema...",
        });

        // Verify the paper data holds sections
        if (!paperData || !paperData.sections || !Array.isArray(paperData.sections)) {
          throw new Error("Gemini returned invalid schema: missing 'sections' array.");
        }

        // 4. UPDATE STATE: pdf (progress 80%)
        await AssignmentModel.findByIdAndUpdate(assignmentId, { status: "pdf" });
        socketManager.emitProgress(assignmentId, "generation:pdf", {
          progress: 80,
          message: "Creating downloadable PDF exam sheet using PDFKit...",
        });

        const pdfPath = await generatePdfFile(assignmentId, paperData, {
          subject: payload.subject,
          class: payload.class,
          timeAllowed: payload.timeAllowed || "45 minutes",
        });

        // Resolve absolute URL for front-end download
        const PORT = process.env.PORT || 5000;
        const pdfUrl = `${process.env.BACKEND_URL || `http://localhost:${PORT}`}/api/pdf/${assignmentId}`;

        // 5. STORE RESULTS IN MONGO
        const generatedPaper = new GeneratedPaperModel({
          assignmentId,
          title: paperData.title || payload.title,
          sections: paperData.sections,
          totalMarks: paperData.totalMarks || payload.questionConfig.reduce((acc: number, c: any) => acc + (c.count * c.marks), 0),
          pdfUrl,
        });
        await generatedPaper.save();

        // 6. UPDATE ASSIGNMENT STATUS TO COMPLETED
        const updatedAssignment = await AssignmentModel.findByIdAndUpdate(
          assignmentId,
          { status: "completed" },
          { new: true }
        );

        socketManager.emitProgress(assignmentId, "generation:completed", {
          progress: 100,
          message: "Assignment generated successfully!",
          data: {
            assignment: updatedAssignment,
            paper: generatedPaper,
          },
        });

        console.log(`✅ Worker successfully finished generation for assignment ${assignmentId}`);
        return { success: true, assignmentId };
      } catch (error: any) {
        console.error(`❌ Worker failed on assignment ${assignmentId}:`, error);

        await AssignmentModel.findByIdAndUpdate(assignmentId, { status: "failed" });
        
        socketManager.emitProgress(assignmentId, "generation:error", {
          progress: 100,
          message: "Failed to generate assessment paper.",
          error: error.message || "Unknown worker error",
        });

        throw error;
      }
    },
    {
      connection: redisConnection,
      concurrency: 2, // Allow 2 concurrent jobs
    }
  );

  worker.on("active", (job) => {
    console.log(`🏃 Job ${job.id} is now active`);
  });

  worker.on("completed", (job, result) => {
    console.log(`🏆 Job ${job.id} completed successfully!`);
  });

  worker.on("failed", (job, err) => {
    console.error(`💥 Job ${job?.id} failed with error:`, err);
  });

  return worker;
};
