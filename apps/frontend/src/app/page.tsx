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
  Bell,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { assignments, fetchAssignments, deleteAssignment, loading } =
    useAssignmentStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  useEffect(() => {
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
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "failed":
        return "bg-red-50 text-red-600 border-red-200";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <div className="space-y-7 md:space-y-8 select-none">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1 border-b border-zinc-100">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-zinc-900 tracking-tight flex items-center gap-2.5">
            <span>Assignments</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </h1>
          <p className="text-sm text-zinc-500 font-medium mt-1">
            Manage and create assignments for your classes.
          </p>
        </div>

        {/* Desktop header actions — hidden on mobile (shown in sidebar mobile bar) */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            className="p-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900 hover:border-zinc-300 transition-all relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-orange-500" />
          </button>

          <div className="flex items-center gap-2.5 pl-1 pr-3 py-1.5 rounded-xl border border-zinc-200 bg-white">
            <div className="w-7 h-7 rounded-full bg-zinc-200 flex items-center justify-center text-[10px] font-bold text-zinc-600">
              JD
            </div>
            <span className="text-sm font-semibold text-zinc-700">John Doe</span>
            <ChevronDown className="w-4 h-4 text-zinc-400" />
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-3 w-full sm:w-auto sm:order-1">
          <div className="relative shrink-0">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 text-xs font-semibold focus:outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-100 cursor-pointer min-w-[7.5rem]"
            >
              <option value="">Filter By</option>
              <option value="Science">Science</option>
              <option value="English">English</option>
              <option value="Mathematics">Mathematics</option>
              <option value="History">History</option>
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400 pointer-events-none" />
          </div>
        </div>

        <div className="relative flex-1 sm:max-w-md sm:order-2">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search Assignment"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400 text-sm font-medium focus:outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-100 transition-all"
          />
        </div>

        <Link
          href="/create"
          className="hidden sm:flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold transition-all shadow-md active:scale-[0.98] whitespace-nowrap sm:order-3"
        >
          <Plus className="w-4 h-4" />
          <span>Create Assignment</span>
        </Link>
      </div>

      {/* Assignment grid / empty / loading */}
      {loading && assignments.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-40 rounded-2xl bg-zinc-50 border border-zinc-100 animate-pulse"
            />
          ))}
        </div>
      ) : assignments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 relative pb-16">
          <AnimatePresence>
            {assignments.map((assignment) => (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.08)] hover:border-zinc-300/80 transition-all duration-300 cursor-pointer"
                onClick={() => {
                  window.location.href = `/assignment/${assignment.id}`;
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <h3 className="text-[15px] font-bold text-zinc-900 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug">
                      {assignment.title}
                    </h3>
                  </div>

                  <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveMenuId(
                          activeMenuId === assignment.id ? null : assignment.id
                        )
                      }
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-50 transition-all"
                      aria-label="Assignment options"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {activeMenuId === assignment.id && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setActiveMenuId(null)}
                        />
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="absolute right-0 mt-1.5 w-40 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg z-20"
                        >
                          <Link
                            href={`/assignment/${assignment.id}`}
                            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-semibold text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 transition-all"
                          >
                            <Eye className="w-3.5 h-3.5 text-zinc-400" />
                            <span>View Assignment</span>
                          </Link>
                          <button
                            type="button"
                            onClick={(e) => handleDelete(assignment.id, e)}
                            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                            <span>Delete</span>
                          </button>
                        </motion.div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 mt-5 pt-4 border-t border-zinc-100 text-[11px] font-semibold text-zinc-500">
                  <div>
                    <span className="text-zinc-400 block text-[10px] font-medium uppercase tracking-wide mb-0.5">
                      Assigned on:
                    </span>
                    <span className="flex items-center gap-1 text-zinc-700">
                      <Calendar className="w-3 h-3 text-zinc-400" />
                      {new Date(assignment.createdAt)
                        .toLocaleDateString("en-GB")
                        .replace(/\//g, "-")}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-400 block text-[10px] font-medium uppercase tracking-wide mb-0.5">
                      Due:
                    </span>
                    <span className="flex items-center justify-end gap-1 text-zinc-700">
                      <Calendar className="w-3 h-3 text-zinc-400" />
                      {new Date(assignment.dueDate)
                        .toLocaleDateString("en-GB")
                        .replace(/\//g, "-")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-100 text-[11px] font-semibold">
                  <span className="text-zinc-500">
                    {assignment.subject} · Class {assignment.class}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[9px] uppercase tracking-wider font-bold ${getStatusColor(assignment.status)}`}
                  >
                    {assignment.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Desktop floating CTA */}
          <div className="hidden lg:block fixed bottom-8 left-1/2 -translate-x-1/2 z-30 lg:left-[calc(50%+8.5rem)]">
            <Link
              href="/create"
              className="flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs transition-all shadow-xl shadow-zinc-900/20 active:scale-[0.98] select-none"
            >
              <Plus className="w-4 h-4 text-orange-400" />
              <span>Create Assignment</span>
            </Link>
          </div>

          {/* Mobile FAB */}
          <Link
            href="/create"
            className="lg:hidden fixed bottom-[5.75rem] right-5 z-30 w-12 h-12 rounded-full bg-white border border-zinc-200 shadow-lg flex items-center justify-center text-orange-500 hover:shadow-xl transition-all active:scale-95"
            aria-label="Create assignment"
          >
            <Plus className="w-5 h-5" />
          </Link>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center px-6 py-14 md:py-20 max-w-lg mx-auto">
          <div className="relative w-28 h-28 mb-7 flex items-center justify-center">
            <div className="w-20 h-20 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center justify-center shadow-inner">
              <FileText className="w-9 h-9 text-zinc-300" />
            </div>
            <div className="absolute top-6 right-6 w-6 h-6 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
              ✕
            </div>
            <div className="absolute -inset-3 border border-dashed border-zinc-200 rounded-3xl -z-10" />
          </div>

          <h2 className="text-lg font-bold text-zinc-900 tracking-tight">
            No assignments yet
          </h2>
          <p className="text-sm text-zinc-500 font-medium max-w-sm mt-2.5 leading-relaxed">
            Create your first assignment to start collecting and grading student
            submissions. You can set up rubrics, define marking criteria, and let
            AI assist with grading.
          </p>

          <Link
            href="/create"
            className="mt-7 flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-bold transition-all shadow-md active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>Create Your First Assignment</span>
          </Link>
        </div>
      )}
    </div>
  );
}
