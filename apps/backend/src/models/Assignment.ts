import mongoose, { Schema, Document } from "mongoose";
import { Assignment as IAssignment, QuestionConfig } from "shared-types";

export interface AssignmentDocument extends Omit<IAssignment, "id">, Document {
  instructions: string;
  fileUrl?: string;
  fileName?: string;
}

const QuestionConfigSchema = new Schema<QuestionConfig>({
  type: { type: String, required: true },
  count: { type: Number, required: true, min: 1 },
  marks: { type: Number, required: true, min: 1 },
});

const AssignmentSchema = new Schema<AssignmentDocument>(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    class: { type: String, required: true, trim: true },
    dueDate: { type: String, required: true },
    instructions: { type: String, default: "" },
    questionConfig: { type: [QuestionConfigSchema], required: true },
    status: {
      type: String,
      enum: ["queued", "started", "processing", "structuring", "pdf", "completed", "failed"],
      default: "queued",
    },
    fileUrl: { type: String },
    fileName: { type: String },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        const r = ret as any;
        r.id = r._id.toString();
        delete r._id;
        delete r.__v;
        return r;
      },
    },
  }
);

export const AssignmentModel = mongoose.model<AssignmentDocument>("Assignment", AssignmentSchema);
