import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useAssignmentStore } from "../store/assignment.store";
import { GenerationStatus } from "shared-types";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

let socket: Socket | null = null;

export const useSocket = (assignmentId: string | null) => {
  const setProgress = useAssignmentStore((state) => state.setProgress);
  const fetchAssignmentDetails = useAssignmentStore((state) => state.fetchAssignmentDetails);
  const silentFetchAssignmentDetails = useAssignmentStore((state) => state.silentFetchAssignmentDetails);
  const activeAssignment = useAssignmentStore((state) => state.activeAssignment);

  // Keep references to prevent stale closures in listeners
  const refs = useRef({
    assignmentId,
    setProgress,
    fetchAssignmentDetails,
    silentFetchAssignmentDetails,
  });

  // Keep refs synchronized on every render
  useEffect(() => {
    refs.current = {
      assignmentId,
      setProgress,
      fetchAssignmentDetails,
      silentFetchAssignmentDetails,
    };
  }, [assignmentId, setProgress, fetchAssignmentDetails, silentFetchAssignmentDetails]);

  // 1. WebSocket Lifecycle & Listeners setup
  useEffect(() => {
    if (!assignmentId) return;

    if (!socket) {
      console.log("🔌 Initializing Socket.IO client...");
      socket = io(SOCKET_URL, {
        withCredentials: true,
        transports: ["websocket", "polling"],
      });

      socket.on("connect", () => {
        console.log("🔌 WebSocket connected successfully! ID:", socket?.id);
        // If room join was pending, join now
        if (refs.current.assignmentId) {
          console.log(`🚪 Re-joining assignment room: assignment_${refs.current.assignmentId} on reconnect`);
          socket?.emit("join-assignment", refs.current.assignmentId);
        }
      });

      socket.on("disconnect", (reason) => {
        console.log("🔌 WebSocket disconnected. Reason:", reason);
      });

      socket.on("connect_error", (error) => {
        console.error("🔌 WebSocket connection error:", error);
      });
    } else if (socket.connected) {
      // If socket already exists and is connected, join room immediately
      console.log(`🚪 Joining assignment room: assignment_${assignmentId}`);
      socket.emit("join-assignment", assignmentId);
    }

    // Custom single listener for general progress event
    const handleProgressEvent = (data: any) => {
      console.log("📢 received generation:progress event", data);
      refs.current.setProgress({
        assignmentId: data.assignmentId,
        status: data.status || (data.event?.split(":")[1] as GenerationStatus),
        message: data.message || "",
        progress: data.progress || 0,
        error: data.error,
        data: data.data,
      });

      if (data.status === "completed" || data.event === "generation:completed") {
        console.log("🏆 Generation completed in general progress handler, refetching details...");
        refs.current.fetchAssignmentDetails(data.assignmentId);
      }
    };
    socket.on("generation:progress", handleProgressEvent);

    // Register all specific socket listeners with console logs
    const eventTypes = ["queued", "started", "processing", "structuring", "pdf", "completed", "error"];
    
    eventTypes.forEach((event) => {
      socket?.on(`generation:${event}`, (payload: any) => {
        console.log(`received generation:${event}`, payload);
        
        refs.current.setProgress({
          assignmentId: refs.current.assignmentId || assignmentId,
          status: event as GenerationStatus,
          message: payload.message || `State: ${event}`,
          progress: payload.progress || 0,
          error: payload.error,
          data: payload.data,
        });

        if (event === "completed") {
          console.log("🏆 Generation completed! Immediately refetching assignment details...");
          refs.current.fetchAssignmentDetails(refs.current.assignmentId || assignmentId);
        }
      });
    });

    // Cleanup on assignmentId change or unmount
    return () => {
      if (socket) {
        console.log(`🚪 Leaving room and cleaning up listeners for assignment: ${assignmentId}`);
        socket.emit("leave-assignment", assignmentId);
        socket.off("generation:progress", handleProgressEvent);
        eventTypes.forEach((event) => {
          socket?.off(`generation:${event}`);
        });
      }
    };
  }, [assignmentId]);

  // 2. Fallback polling setup (every 2.5 seconds when not in a terminal state)
  useEffect(() => {
    if (!assignmentId) return;

    // Check if the current assignment is not in a terminal state
    const isTerminal = activeAssignment?.status === "completed" || activeAssignment?.status === "failed";
    
    if (isTerminal) return;

    console.log(`⏱️ Initializing fallback polling every 2.5s for assignment: ${assignmentId}`);
    
    const interval = setInterval(() => {
      const currentStatus = useAssignmentStore.getState().activeAssignment?.status;
      if (currentStatus === "completed" || currentStatus === "failed") {
        console.log("⏱️ Terminal state reached. Stopping fallback polling.");
        clearInterval(interval);
        return;
      }
      
      console.log(`⏱️ Fallback polling active assignment details for: ${assignmentId}`);
      refs.current.silentFetchAssignmentDetails(assignmentId);
    }, 2500);

    return () => {
      console.log("⏱️ Clearing fallback polling interval");
      clearInterval(interval);
    };
  }, [assignmentId, activeAssignment?.status]);

  return socket;
};
