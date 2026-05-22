"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAssignmentStore } from "../store/assignment.store";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Calendar, FileText, ArrowLeft, ArrowRight, Sparkles, UploadCloud } from "lucide-react";
import { useState } from "react";

// Validate assignment inputs on client
const formSchema = z.object({
  title: z.string().min(1, "Assignment title is required"),
  subject: z.string().min(1, "Subject is required"),
  class: z.string().min(1, "Class/Grade is required"),
  dueDate: z.string().refine((val) => {
    const parsedDate = new Date(val);
    if (isNaN(parsedDate.getTime())) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return parsedDate >= today;
  }, "Due date cannot be in the past"),
  questionConfig: z.array(
    z.object({
      type: z.string().min(1, "Question type is required"),
      count: z.number().int().min(1, "Count must be at least 1"),
      marks: z.number().min(0.5, "Marks must be positive"),
    })
  ).min(1, "At least one question type is required"),
  instructions: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateForm() {
  const router = useRouter();
  const createAssignment = useAssignmentStore((state) => state.createAssignment);
  const [fileDetails, setFileDetails] = useState<{ name: string; size: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Default question configurations to match Figma Image 3!
  const defaultValues: FormValues = {
    title: "",
    subject: "",
    class: "",
    dueDate: "",
    questionConfig: [
      { type: "Multiple Choice Questions", count: 4, marks: 1 },
      { type: "Short Questions", count: 3, marks: 2 },
      { type: "Diagram/Graph-Based Questions", count: 5, marks: 5 },
      { type: "Numerical Problems", count: 5, marks: 5 },
    ],
    instructions: "",
  };

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questionConfig",
  });

  const questionConfigWatch = watch("questionConfig");

  // Calculate totals
  const totalQuestions = questionConfigWatch.reduce((sum, item) => sum + (Number(item.count) || 0), 0);
  const totalMarks = questionConfigWatch.reduce((sum, item) => sum + ((Number(item.count) || 0) * (Number(item.marks) || 0)), 0);

  // File Upload Sim (Integrates metadata passing)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setTimeout(() => {
        setFileDetails({
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        });
        setIsUploading(false);
      }, 1000);
    }
  };

  const onSubmit = async (data: FormValues) => {
    try {
      // Package payload, passing optional file url (we mock it or link it)
      const payload = {
        ...data,
        fileUrl: fileDetails ? "https://utfs.io/f/mock-attachment-pdf" : undefined,
        fileName: fileDetails?.name,
      };

      const result = await createAssignment(payload);
      // Route immediately to assignment detail page where Socket listens to progress!
      router.push(`/assignment/${result.id}`);
    } catch (error) {
      console.error("Submission error:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-12 select-none">
      
      {/* HEADER SECTION */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-2.5 rounded-xl border border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Create Assignment</h1>
          <p className="text-xs text-zinc-500 font-medium">Set up a new assessment for your students</p>
        </div>
      </div>

      {/* STEP CONTAINER */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel border border-zinc-800/80 shadow-xl space-y-8">
        
        {/* ASSIGNMENT PRIMARY DETAILS */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-800/60 pb-2">
            Assignment Details
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5 col-span-1 md:col-span-1">
              <label className="text-xs font-semibold text-zinc-400">Assignment Title</label>
              <input
                type="text"
                placeholder="e.g. Quiz on Electricity"
                {...register("title")}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950/85 text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all duration-200"
              />
              {errors.title && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.title.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400">Subject</label>
              <input
                type="text"
                placeholder="e.g. Science"
                {...register("subject")}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950/85 text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all duration-200"
              />
              {errors.subject && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.subject.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400">Class/Grade</label>
              <input
                type="text"
                placeholder="e.g. 5th"
                {...register("class")}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950/85 text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all duration-200"
              />
              {errors.class && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.class.message}</p>}
            </div>
          </div>
        </div>

        {/* DRAG & DROP FILE UPLOAD BOX */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-zinc-400 block">Upload Supporting Context (Optional)</label>
          
          <div className="relative border-2 border-dashed border-zinc-800 rounded-2xl p-6 bg-zinc-950/30 text-center hover:bg-zinc-900/10 hover:border-zinc-700 transition-all duration-200 cursor-pointer">
            <input
              type="file"
              accept=".pdf,.doc,.docx,.png,.jpeg,.jpg"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            
            {isUploading ? (
              <div className="flex flex-col items-center justify-center space-y-2 py-4">
                <div className="w-8 h-8 rounded-full border-2 border-zinc-700 border-t-zinc-400 animate-spin" />
                <span className="text-xs text-zinc-400 font-medium">Uploading document...</span>
              </div>
            ) : fileDetails ? (
              <div className="flex flex-col items-center justify-center space-y-2 py-2">
                <div className="w-10 h-10 rounded-xl bg-orange-600/10 border border-orange-500/20 flex items-center justify-center text-orange-500">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-zinc-200 truncate max-w-xs">{fileDetails.name}</span>
                <span className="text-[10px] text-zinc-500 font-medium">{fileDetails.size}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFileDetails(null);
                  }}
                  className="mt-2 text-xs text-red-400 hover:text-red-300 font-bold transition-all relative z-20"
                >
                  Remove File
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-10 h-10 mx-auto rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-zinc-300">Choose a file or drag & drop it here</span>
                  <p className="text-[10px] text-zinc-500 mt-1">PDF, Word Document, PNG, JPEG up to 10MB</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* DUE DATE SELECTOR */}
        <div className="space-y-1.5 max-w-sm">
          <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
            <span>Due Date</span>
          </label>
          <input
            type="date"
            {...register("dueDate")}
            className="w-full px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950/85 text-white text-sm focus:outline-none focus:border-zinc-500 transition-all duration-200"
          />
          {errors.dueDate && <p className="text-[11px] text-red-500 font-medium mt-1">{errors.dueDate.message}</p>}
        </div>

        {/* QUESTION CONFIG LIST EDITOR */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-800/60 pb-2">
            Question Configuration
          </h2>

          <div className="space-y-4">
            {fields.map((field, index) => {
              const currentConfig = questionConfigWatch?.[index];
              const countValue = currentConfig?.count || 0;
              const marksValue = currentConfig?.marks || 0;

              return (
                <div
                  key={field.id}
                  className="flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800/50"
                >
                  {/* Select Dropdown Type */}
                  <div className="flex-1 space-y-1">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Question Type</label>
                    <select
                      {...register(`questionConfig.${index}.type` as const)}
                      className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-white text-xs font-semibold focus:outline-none transition-all"
                    >
                      <option value="Multiple Choice Questions">Multiple Choice Questions</option>
                      <option value="Short Questions">Short Questions</option>
                      <option value="Diagram/Graph-Based Questions">Diagram/Graph-Based Questions</option>
                      <option value="Numerical Problems">Numerical Problems</option>
                      <option value="Long Answer Questions">Long Answer Questions</option>
                    </select>
                  </div>

                  {/* Stepper counts */}
                  <div className="w-full md:w-36 space-y-1">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide block">No. of Questions</label>
                    <div className="flex items-center border border-zinc-800 rounded-lg bg-zinc-950 overflow-hidden h-9">
                      <button
                        type="button"
                        onClick={() => setValue(`questionConfig.${index}.count`, Math.max(1, countValue - 1))}
                        className="px-3 text-zinc-400 hover:text-white font-bold transition-all text-sm h-full"
                      >
                        -
                      </button>
                      <span className="flex-1 text-center text-xs font-bold text-white">
                        {countValue}
                      </span>
                      <button
                        type="button"
                        onClick={() => setValue(`questionConfig.${index}.count`, countValue + 1)}
                        className="px-3 text-zinc-400 hover:text-white font-bold transition-all text-sm h-full"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Stepper marks */}
                  <div className="w-full md:w-32 space-y-1">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide block">Marks</label>
                    <div className="flex items-center border border-zinc-800 rounded-lg bg-zinc-950 overflow-hidden h-9">
                      <button
                        type="button"
                        onClick={() => setValue(`questionConfig.${index}.marks`, Math.max(0.5, marksValue - 0.5))}
                        className="px-3 text-zinc-400 hover:text-white font-bold transition-all text-sm h-full"
                      >
                        -
                      </button>
                      <span className="flex-1 text-center text-xs font-bold text-white">
                        {marksValue}
                      </span>
                      <button
                        type="button"
                        onClick={() => setValue(`questionConfig.${index}.marks`, marksValue + 0.5)}
                        className="px-3 text-zinc-400 hover:text-white font-bold transition-all text-sm h-full"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Delete Row button */}
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="p-2 mt-4 md:mt-4 rounded-lg bg-zinc-950 hover:bg-red-950/20 border border-zinc-800 text-zinc-500 hover:text-red-400 transition-all duration-200 self-end md:self-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add question type button */}
          <button
            type="button"
            onClick={() => append({ type: "Multiple Choice Questions", count: 2, marks: 1 })}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 hover:bg-zinc-800/40 text-zinc-300 hover:text-white text-xs font-bold transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>Add Question Type</span>
          </button>

          {/* Totals panel */}
          <div className="flex items-center justify-end gap-6 text-xs font-bold text-zinc-400 pt-2 pr-2 border-t border-zinc-900/60">
            <span>Total Questions: <span className="text-white text-sm ml-1">{totalQuestions}</span></span>
            <span>Total Marks: <span className="text-white text-sm ml-1">{totalMarks}</span></span>
          </div>
        </div>

        {/* ADDITIONAL INFORMATION */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-800/60 pb-2">
            Additional Information (For better output)
          </h2>
          <div className="space-y-1.5 relative">
            <textarea
              placeholder="e.g. Generate a question paper for 3 hour exam duration. Focus on chapter 1 and 2, including moderate difficulty questions..."
              rows={4}
              {...register("instructions")}
              className="w-full px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-950/85 text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all duration-200 resize-none"
            />
            {/* Ambient mic indicator decoration */}
            <div className="absolute bottom-3.5 right-3.5 w-6 h-6 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-600 hover:text-zinc-300 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION BUTTONS */}
        <div className="flex items-center justify-between pt-4 border-t border-zinc-850">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-800 bg-transparent hover:bg-zinc-900 text-zinc-400 hover:text-white text-sm font-semibold transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>
          
          <button
            type="submit"
            disabled={!isValid}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 active:scale-98 ${
              isValid
                ? "bg-zinc-100 hover:bg-white text-black shadow-lg shadow-white/5 cursor-pointer"
                : "bg-zinc-850 text-zinc-600 cursor-not-allowed border border-zinc-800/60"
            }`}
          >
            <span>Next</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </form>
  );
}
