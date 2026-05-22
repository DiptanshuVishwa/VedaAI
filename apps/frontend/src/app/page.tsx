"use client";

import { useEffect, useState } from "react";
import { useAssignmentStore } from "../store/assignment.store";
import Link from "next/link";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Trash2, 
  Eye, 
  FileText,
  Calendar,
  AlertCircle,
  Bell,
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { assignments, fetchAssignments, deleteAssignment, loading } = useAssignmentStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  useEffect(() => {
    // Initial load
    fetchAssignments(searchQuery, subjectFilter);
  }, [searchQuery, subjectFilter, fetchAssignments]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (confirm("Are you sure you want to delete this assignment?")) {
      await deleteAssignment(id);
      setActiveMenuId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "failed":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      default:
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    }
  };

  return (
    <div className="space-y-8 select-none">
      {/* TOP HEADER CONTROLS BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/50 pb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Assignments</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </h1>
          <p className="text-xs text-zinc-500 font-medium">Manage and create assessments for your classes.</p>
        </div>

        {/* User profile details matching Figma header */}
        <div className="flex items-center gap-4 self-end md:self-center">
          <button className="p-2 rounded-xl border border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-orange-500" />
          </button>
          
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-zinc-800 bg-zinc-900/40">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-300">
              JD
            </div>
            <span className="text-xs font-bold text-zinc-300">John Doe</span>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        
        {/* Search Input bar */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search Assignment"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950/60 text-white placeholder-zinc-600 text-xs font-medium focus:outline-none focus:border-zinc-700 transition-all"
          />
        </div>

        {/* Filters Select lists */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <div className="relative">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:text-white text-xs font-bold focus:outline-none cursor-pointer"
            >
              <option value="">Filter By Subject</option>
              <option value="Science">Science</option>
              <option value="English">English</option>
              <option value="Mathematics">Mathematics</option>
              <option value="History">History</option>
            </select>
            <Filter className="absolute right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
          </div>
          
          <Link
            href="/create"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-white text-black text-xs font-bold transition-all shadow-md active:scale-97 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Create Assignment</span>
          </Link>
        </div>

      </div>

      {/* MAIN CARDS GRID */}
      {loading && assignments.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-zinc-900/35 border border-zinc-850 animate-pulse" />
          ))}
        </div>
      ) : assignments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative pb-12">
          
          <AnimatePresence>
            {assignments.map((assignment) => (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative rounded-2xl glass-card p-5 space-y-4 cursor-pointer"
                onClick={() => {
                  window.location.href = `/assignment/${assignment.id}`;
                }}
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="space-y-1 pr-4">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">
                      {assignment.subject} • Class {assignment.class}
                    </span>
                    <h3 className="text-sm font-bold text-white group-hover:text-orange-400 transition-colors line-clamp-1">
                      {assignment.title}
                    </h3>
                  </div>

                  {/* Actions Dropdown Popover */}
                  <div className="relative" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setActiveMenuId(activeMenuId === assignment.id ? null : assignment.id)}
                      className="p-1.5 rounded-lg bg-zinc-950/60 border border-zinc-850 text-zinc-500 hover:text-white transition-all hover:bg-zinc-800"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>

                    {activeMenuId === assignment.id && (
                      <>
                        <div 
                          className="fixed inset-0 z-10" 
                          onClick={() => setActiveMenuId(null)}
                        />
                        <div className="absolute right-0 mt-2 w-36 rounded-xl border border-zinc-800 bg-zinc-950 p-1.5 shadow-2xl z-20 animate-in fade-in slide-in-from-top-2 duration-150">
                          <Link
                            href={`/assignment/${assignment.id}`}
                            className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-900/80 transition-all"
                          >
                            <Eye className="w-3.5 h-3.5 text-zinc-500" />
                            <span>View Assignment</span>
                          </Link>
                          <button
                            onClick={(e) => handleDelete(assignment.id, e)}
                            className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-950/20 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500/80" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-zinc-400 border-t border-zinc-850 pt-3">
                  <div className="space-y-0.5">
                    <span className="text-zinc-600 block uppercase tracking-wide">Assigned on:</span>
                    <span className="flex items-center gap-1 text-zinc-300">
                      <Calendar className="w-3 h-3 text-zinc-500" />
                      <span>{new Date(assignment.createdAt).toLocaleDateString("en-GB").replace(/\//g, "-")}</span>
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-zinc-600 block uppercase tracking-wide">Due Date:</span>
                    <span className="flex items-center gap-1 text-zinc-300">
                      <Calendar className="w-3 h-3 text-zinc-500" />
                      <span>{new Date(assignment.dueDate).toLocaleDateString("en-GB").replace(/\//g, "-")}</span>
                    </span>
                  </div>
                </div>

                {/* Bottom line: question count and status */}
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="text-zinc-500">
                    {assignment.questionConfig.length} Sections
                  </span>
                  
                  <span className={`px-2 py-0.5 rounded-full border text-[9px] uppercase tracking-wider font-extrabold ${getStatusColor(assignment.status)}`}>
                    {assignment.status}
                  </span>
                </div>

              </motion.div>
            ))}
          </AnimatePresence>

          {/* Floating Action Button bottom center */}
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 lg:left-[calc(50%+128px)]">
            <Link
              href="/create"
              className="flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-white font-bold text-xs transition-all shadow-2xl active:scale-97 select-none"
            >
              <Plus className="w-4 h-4 text-orange-500" />
              <span>Create Assignment</span>
            </Link>
          </div>

        </div>
      ) : (
        /* EMPTY STATE GRAPHICS */
        <div className="flex flex-col items-center justify-center text-center p-8 md:p-16 rounded-3xl glass-panel border border-zinc-850/60 max-w-2xl mx-auto mt-8">
          
          <div className="relative w-24 h-24 mb-6 flex items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 shadow-inner">
            <FileText className="w-10 h-10 text-zinc-600" />
            <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-red-650 border-2 border-zinc-900 flex items-center justify-center font-bold text-[10px] text-white">
              ✕
            </div>
            {/* Swirly decoration */}
            <div className="absolute -inset-2 border border-dashed border-zinc-850 rounded-3xl -z-10 animate-spin-slow" />
          </div>

          <h2 className="text-lg font-bold text-white tracking-tight">No assignments yet</h2>
          <p className="text-xs text-zinc-500 font-medium max-w-sm mt-3 leading-relaxed">
            Create your first assignment to start collecting and grading student submissions. You can set up rubrics, define marking criteria, and let AI assist with grading.
          </p>

          <Link
            href="/create"
            className="mt-6 flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-100 hover:bg-white text-black text-xs font-bold transition-all shadow-md active:scale-97"
          >
            <Plus className="w-4 h-4" />
            <span>Create Your First Assignment</span>
          </Link>

        </div>
      )}
    </div>
  );
}
