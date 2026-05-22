"use client";

import { useAssignmentStore } from "../store/assignment.store";
import { Loader2, CheckCircle2, Clock, ShieldAlert, Sparkles, FileText, Cpu, Database } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ProgressStepper() {
  const progress = useAssignmentStore((state) => state.progress);

  if (!progress) return null;

  const steps = [
    { key: "queued", label: "Queued", icon: Clock },
    { key: "started", label: "Started", icon: Sparkles },
    { key: "processing", label: "AI Generation", icon: Cpu },
    { key: "structuring", label: "JSON Parsing", icon: Database },
    { key: "pdf", label: "PDF Export", icon: FileText },
  ];

  const getStepIndex = (status: string) => {
    return steps.findIndex((s) => s.key === status);
  };

  const activeIndex = getStepIndex(progress.status);
  const isError = progress.status === "failed";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -15 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="w-full max-w-lg p-6 rounded-3xl glass-panel border border-zinc-700/60 shadow-2xl relative overflow-hidden"
        >
          {/* Top subtle ambient glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-12 bg-orange-500/10 blur-2xl rounded-full" />

          {/* Stepper Header */}
          <div className="text-center mb-6">
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center justify-center gap-2">
              {!isError && <Loader2 className="w-5 h-5 text-orange-500 animate-spin" />}
              {isError && <ShieldAlert className="w-5 h-5 text-red-500" />}
              <span>{isError ? "Generation Failed" : "Generating Assessment"}</span>
            </h3>
            <p className="text-sm text-zinc-400 mt-2.5 font-medium px-4 min-h-[40px]">
              {progress.message}
            </p>
          </div>

          {/* Stepper Progress bar */}
          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-8 relative">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress.progress}%` }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className={`h-full rounded-full relative ${
                isError 
                  ? "bg-red-600 shadow-[0_0_12px_rgba(239,68,68,0.5)]" 
                  : "bg-gradient-to-r from-orange-500 to-amber-500 shadow-[0_0_12px_rgba(249,115,22,0.4)]"
              }`}
            />
          </div>

          {/* Steps Indicator list */}
          <div className="space-y-4">
            {steps.map((step, idx) => {
              const StepIcon = step.icon;
              const isCompleted = !isError && idx < activeIndex;
              const isActive = !isError && idx === activeIndex;
              const isPending = idx > activeIndex;

              return (
                <div
                  key={step.key}
                  className={`flex items-center gap-4 p-3 rounded-2xl border transition-all duration-200 ${
                    isActive
                      ? "bg-zinc-800/60 border-zinc-700/65 shadow-sm scale-102"
                      : isCompleted
                      ? "bg-zinc-900/30 border-transparent opacity-75"
                      : "bg-transparent border-transparent opacity-40"
                  }`}
                >
                  {/* Step status icon */}
                  <div className="flex-shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-500/10" />
                    ) : isActive ? (
                      <Loader2 className="w-5 h-5 text-orange-500 animate-spin" />
                    ) : (
                      <StepIcon className="w-5 h-5 text-zinc-500" />
                    )}
                  </div>

                  {/* Step details */}
                  <div className="flex-1">
                    <span
                      className={`text-sm font-semibold transition-colors duration-200 ${
                        isActive ? "text-white" : isCompleted ? "text-zinc-300" : "text-zinc-500"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>

                  {/* Right index tag */}
                  <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                    Step 0{idx + 1}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Close/Retry Actions if failed */}
          {isError && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 pt-4 border-t border-zinc-850 flex items-center justify-center gap-3"
            >
              <p className="text-xs text-red-400 font-medium">
                Error details: {progress.error || "Generation process timed out"}
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
