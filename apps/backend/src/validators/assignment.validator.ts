import { z } from "zod";

export const QuestionConfigSchema = z.object({
  type: z.string().min(1, "Question type is required"),
  count: z.number().int().min(1, "Number of questions must be at least 1"),
  marks: z.number().min(0.5, "Marks must be positive"),
});

export const CreateAssignmentSchema = z.object({
  title: z.string().min(1, "Assignment title is required"),
  subject: z.string().min(1, "Subject is required"),
  class: z.string().min(1, "Class is required"),
  dueDate: z.string().refine((val) => {
    const parsedDate = new Date(val);
    if (isNaN(parsedDate.getTime())) return false;
    const now = new Date();
    // Reset hours to only compare date if necessary, but checking if parsedDate > now is generally accurate
    // To avoid issues with minor timezone deviations, let's just make sure it's not a historical day.
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return parsedDate >= today;
  }, "Due date cannot be in the past"),
  questionConfig: z.array(QuestionConfigSchema).min(1, "At least one question configuration is required"),
  instructions: z.string().optional(),
  fileUrl: z.string().url("Invalid file URL").optional().or(z.literal("")),
  fileName: z.string().optional(),
});
