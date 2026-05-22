export interface QuestionConfig {
  type: string;
  count: number;
  marks: number;
}

export interface AssignmentInput {
  title: string;
  subject: string;
  class: string;
  dueDate: string; // ISO String
  questionConfig: QuestionConfig[];
  instructions?: string;
  fileUrl?: string; // Optional file attachment context
  fileName?: string;
}

export interface Question {
  question: string;
  difficulty: "Easy" | "Moderate" | "Challenging";
  marks: number;
  answer: string;
}

export interface Section {
  title: string;
  instruction: string;
  questions: Question[];
}

export interface GeneratedPaperData {
  title: string;
  sections: Section[];
  totalMarks: number;
}

export type GenerationStatus =
  | "queued"
  | "started"
  | "processing"
  | "structuring"
  | "pdf"
  | "completed"
  | "failed";

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  class: string;
  dueDate: string;
  instructions?: string;
  questionConfig: QuestionConfig[];
  status: GenerationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedPaper {
  id: string;
  assignmentId: string;
  title: string;
  sections: Section[];
  totalMarks: number;
  pdfUrl?: string;
  createdAt: string;
}

export interface GenerationProgressEvent {
  assignmentId: string;
  status: GenerationStatus;
  message: string;
  progress: number; // 0 to 100
  error?: string;
  data?: any; // Hold paper data when completed
}
