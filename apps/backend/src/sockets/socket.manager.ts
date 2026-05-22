import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import dotenv from "dotenv";

dotenv.config();

class SocketManager {
  private io: Server | null = null;

  public init(server: HttpServer): Server {
    this.io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true,
      },
    });

    this.io.on("connection", (socket: Socket) => {
      console.log(`🔌 Client connected to WebSocket: ${socket.id}`);

      // Allow client to join a specific assignment's update channel
      socket.on("join-assignment", (assignmentId: string) => {
        if (assignmentId) {
          socket.join(`assignment_${assignmentId}`);
          console.log(`🚪 Client ${socket.id} joined room: assignment_${assignmentId}`);
        }
      });
 
      socket.on("leave-assignment", (assignmentId: string) => {
        if (assignmentId) {
          socket.leave(`assignment_${assignmentId}`);
          console.log(`🚪 Client ${socket.id} left room: assignment_${assignmentId}`);
        }
      });

      socket.on("disconnect", () => {
        console.log(`🔌 Client disconnected: ${socket.id}`);
      });
    });

    return this.io;
  }

  public getIO(): Server {
    if (!this.io) {
      throw new Error("Socket.IO has not been initialized. Call init(server) first.");
    }
    return this.io;
  }

  public emitProgress(assignmentId: string, eventName: string, payload: any): void {
    if (this.io) {
      // Send to the specific room
      this.io.to(`assignment_${assignmentId}`).emit(eventName, payload);
      // Also send a general status event for easy catching
      this.io.to(`assignment_${assignmentId}`).emit("generation:progress", {
        assignmentId,
        event: eventName,
        ...payload,
      });
      console.log(`📢 Emitted Socket Event '${eventName}' to room assignment_${assignmentId}`);
    } else {
      console.warn("⚠️ WebSocket Server not initialized. Cannot emit progress event.");
    }
  }
}

export const socketManager = new SocketManager();
