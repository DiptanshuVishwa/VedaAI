import { create } from "zustand";
import axios from "axios";
import { Assignment, GeneratedPaper, AssignmentInput, GenerationProgressEvent } from "shared-types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface AssignmentState {
  assignments: Assignment[];
  activeAssignment: Assignment | null;
  activePaper: GeneratedPaper | null;
  loading: boolean;
  error: string | null;
  progress: GenerationProgressEvent | null;
  
  // Actions
  fetchAssignments: (search?: string, subject?: string) => Promise<void>;
  fetchAssignmentDetails: (id: string) => Promise<void>;
  createAssignment: (input: AssignmentInput) => Promise<Assignment>;
  regenerateAssignment: (id: string) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;
  setProgress: (progress: GenerationProgressEvent | null) => void;
  silentFetchAssignmentDetails: (id: string) => Promise<void>;
  clearActive: () => void;
}

export const useAssignmentStore = create<AssignmentState>((set, get) => ({
  assignments: [],
  activeAssignment: null,
  activePaper: null,
  loading: false,
  error: null,
  progress: null,

  fetchAssignments: async (search, subject) => {
    set({ loading: true, error: null });
    try {
      const params: any = {};
      if (search) params.search = search;
      if (subject) params.subject = subject;

      const response = await axios.get(`${API_URL}/api/assignments`, { params });
      if (response.data.success) {
        set({ assignments: response.data.assignments, loading: false });
      } else {
        set({ error: "Failed to fetch assignments", loading: false });
      }
    } catch (err: any) {
      set({ error: err.response?.data?.error || err.message, loading: false });
    }
  },

  fetchAssignmentDetails: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get(`${API_URL}/api/assignments/${id}`);
      if (response.data.success) {
        set({
          activeAssignment: response.data.assignment,
          activePaper: response.data.paper,
          loading: false,
        });
      } else {
        set({ error: "Failed to load assignment details", loading: false });
      }
    } catch (err: any) {
      set({ error: err.response?.data?.error || err.message, loading: false });
    }
  },

  createAssignment: async (input) => {
    set({ loading: true, error: null, progress: null });
    try {
      const response = await axios.post(`${API_URL}/api/assignments`, input);
      if (response.data.success) {
        const newAssignment = response.data.assignment;
        set((state) => ({
          assignments: [newAssignment, ...state.assignments],
          activeAssignment: newAssignment,
          loading: false,
        }));
        return newAssignment;
      } else {
        throw new Error(response.data.error || "Failed to create assignment");
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.error || err.message;
      set({ error: errMsg, loading: false });
      throw new Error(errMsg);
    }
  },

  regenerateAssignment: async (id) => {
    set({ loading: true, error: null, progress: null });
    try {
      const response = await axios.post(`${API_URL}/api/generate/${id}`);
      if (response.data.success) {
        set({
          activeAssignment: response.data.assignment,
          activePaper: null,
          loading: false,
        });
      } else {
        throw new Error(response.data.error || "Failed to regenerate assignment");
      }
    } catch (err: any) {
      set({ error: err.response?.data?.error || err.message, loading: false });
      throw err;
    }
  },

  deleteAssignment: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.delete(`${API_URL}/api/assignments/${id}`);
      if (response.data.success) {
        set((state) => ({
          assignments: state.assignments.filter((a) => a.id !== id),
          activeAssignment: state.activeAssignment?.id === id ? null : state.activeAssignment,
          activePaper: state.activeAssignment?.id === id ? null : state.activePaper,
          loading: false,
        }));
      }
    } catch (err: any) {
      set({ error: err.response?.data?.error || err.message, loading: false });
    }
  },

  setProgress: (progress) => {
    set((state) => {
      const updatedActiveAssignment = state.activeAssignment && progress && state.activeAssignment.id === progress.assignmentId
        ? { ...state.activeAssignment, status: progress.status }
        : state.activeAssignment;

      // If it's completed, we also want to set activePaper and clear progress
      if (progress?.status === "completed" && progress.data) {
        return {
          progress: null,
          activeAssignment: progress.data.assignment || updatedActiveAssignment,
          activePaper: progress.data.paper || state.activePaper,
        };
      }

      if (progress?.status === "failed") {
        return {
          progress,
          activeAssignment: updatedActiveAssignment ? { ...updatedActiveAssignment, status: "failed" as any } : null,
        };
      }

      return {
        progress,
        activeAssignment: updatedActiveAssignment,
      };
    });
  },

  silentFetchAssignmentDetails: async (id) => {
    try {
      const response = await axios.get(`${API_URL}/api/assignments/${id}`);
      if (response.data.success) {
        set({
          activeAssignment: response.data.assignment,
          activePaper: response.data.paper,
        });
      }
    } catch (err) {
      console.warn("Silent fetch failed:", err);
    }
  },

  clearActive: () => {
    set({ activeAssignment: null, activePaper: null, progress: null, error: null });
  },
}));
