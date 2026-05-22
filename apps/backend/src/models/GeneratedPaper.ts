import mongoose, { Schema, Document } from "mongoose";
import { GeneratedPaper as IGeneratedPaper, Section } from "shared-types";

export interface GeneratedPaperDocument extends Omit<IGeneratedPaper, "id">, Document {}

const QuestionSchema = new Schema({
  question: { type: String, required: true },
  difficulty: { type: String, enum: ["Easy", "Moderate", "Challenging"], required: true },
  marks: { type: Number, required: true },
  answer: { type: String, required: true },
});

const SectionSchema = new Schema<Section>({
  title: { type: String, required: true },
  instruction: { type: String, required: true },
  questions: { type: [QuestionSchema], required: true },
});

const GeneratedPaperSchema = new Schema<GeneratedPaperDocument>(
  {
    assignmentId: { type: Schema.Types.ObjectId as any, ref: "Assignment", required: true },
    title: { type: String, required: true },
    sections: { type: [SectionSchema], required: true },
    totalMarks: { type: Number, required: true },
    pdfUrl: { type: String },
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

export const GeneratedPaperModel = mongoose.model<GeneratedPaperDocument>(
  "GeneratedPaper",
  GeneratedPaperSchema
);
