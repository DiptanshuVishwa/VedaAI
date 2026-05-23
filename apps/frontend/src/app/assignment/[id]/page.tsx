"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAssignmentStore } from "../../../store/assignment.store";
import { useSocket } from "../../../hooks/useSocket";
import ExamPaper from "../../../components/ExamPaper";
import { 
  ArrowLeft, 
  Download, 
  RefreshCw, 
  Loader2, 
  ShieldAlert, 
  CheckCircle2,
  FileText
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function AssignmentOutputPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const { 
    activeAssignment, 
    activePaper, 
    fetchAssignmentDetails, 
    regenerateAssignment, 
    loading, 
    error 
  } = useAssignmentStore();

  // Listen to live WebSocket status changes for this assignment!
  useSocket(id);

  useEffect(() => {
    if (id) {
      fetchAssignmentDetails(id);
    }
  }, [id, fetchAssignmentDetails]);

  const handleDownloadPdf = () => {
    if (!id) return;
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    window.open(`${API_URL}/api/pdf/${id}`, "_blank");
  };

  const handleRegenerate = async () => {
    if (!id) return;
    if (confirm("Are you sure you want to regenerate this assignment? The current version will be overwritten.")) {
      await regenerateAssignment(id);
    }
  };

  // 1. LOADING OVERLAY SKELETON
  if (loading && !activeAssignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 select-none">
        <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
        <p className="text-sm text-zinc-500 font-semibold">Loading assignment details...</p>
      </div>
    );
  }

  // 2. ERROR DISPLAY
  if (error && !activeAssignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-md mx-auto space-y-5 select-none">
        <div className="w-14 h-14 rounded-2xl bg-red-950/20 border border-red-500/25 flex items-center justify-center text-red-400">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Failed to load assignment</h2>
          <p className="text-xs text-zinc-500 mt-2 font-medium leading-relaxed">{error}</p>
        </div>
        <Link
          href="/"
          className="px-5 py-3 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold transition-all"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  // 3. WAITING IN QUEUE / PROCESSING
  if (activeAssignment && activeAssignment.status !== "completed" && activeAssignment.status !== "failed") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] text-center max-w-md mx-auto space-y-6 select-none">
        <div className="relative w-20 h-20 flex items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800">
          <FileText className="w-8 h-8 text-zinc-500" />
          <Loader2 className="w-14 h-14 absolute border border-t-orange-500 border-zinc-900 rounded-full animate-spin" />
        </div>
        
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Creating Question Paper</h2>
          <p className="text-xs text-zinc-500 mt-2 font-medium leading-relaxed">
            Please wait while VedaAI communicates with Gemini 2.5 Flash to generate your structured exam sheet.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/85 text-[11px] font-bold text-orange-400 flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
          <span>Status: {activeAssignment.status.toUpperCase()}</span>
        </div>
      </div>
    );
  }

  // 4. GENERATION FAILED IN WORKER
  if (activeAssignment && activeAssignment.status === "failed") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] text-center max-w-md mx-auto space-y-6 select-none">
        <div className="w-14 h-14 rounded-2xl bg-red-950/20 border border-red-500/25 flex items-center justify-center text-red-500">
          <ShieldAlert className="w-7 h-7" />
        </div>
        
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Assessment Generation Failed</h2>
          <p className="text-xs text-zinc-500 mt-2 font-medium leading-relaxed">
            The background worker failed to compile or validate the JSON returned by the AI service.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRegenerate}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-100 hover:bg-white text-black text-xs font-bold transition-all shadow-md active:scale-97"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Regenerate Assignment</span>
          </button>
          
          <Link
            href="/"
            className="px-5 py-3 rounded-xl border border-zinc-800 bg-transparent hover:bg-zinc-900 text-zinc-400 text-xs font-bold transition-all"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (!activeAssignment) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 select-none">
        <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
        <p className="text-sm text-zinc-500 font-semibold">Loading details...</p>
      </div>
    );
  }

  // 5. SUCCESSFUL COMPLETED LAYOUT
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      
      {/* Figma Output Page Header Dark Banner Card */}
      <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800/80 shadow-lg space-y-4 select-none">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Assignments</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/5 px-3 py-1 rounded-full border border-emerald-500/10">
            <CheckCircle2 className="w-3.5 h-3.5 fill-emerald-500/10" />
            <span>Completed</span>
          </div>
        </div>

        {/* Customized Greeting Header matching Figma Image 1 */}
        <h2 className="text-sm md:text-base font-bold text-zinc-200 leading-relaxed max-w-2xl">
          Certainly, John Doe! Here are customized Question Paper for your CBSE Grade {activeAssignment.class} {activeAssignment.subject} classes on the NCERT chapters:
        </h2>

        {/* Buttons layout */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleDownloadPdf}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-bold transition-all active:scale-[0.98] select-none"
          >
            <Download className="w-4 h-4" />
            <span>Download as PDF</span>
          </button>

          <button
            onClick={handleRegenerate}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-bold transition-all active:scale-[0.98] select-none"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Regenerate Assignment</span>
          </button>
        </div>
      </div>

      {/* RENDER THE EXAM SHEET SHEET */}
      {activePaper && (
        <ExamPaper 
          paper={activePaper} 
          subject={activeAssignment.subject} 
          classNameLabel={activeAssignment.class} 
        />
      )}

    </motion.div>
  );
}
