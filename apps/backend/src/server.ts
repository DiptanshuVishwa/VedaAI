import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import { socketManager } from "./sockets/socket.manager";
import assignmentRoutes from "./routes/assignment.routes";
import { initAssignmentWorker } from "./workers/assignment.worker";

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Enable CORS
const corsOrigin = process.env.FRONTEND_URL || "http://localhost:3000";
app.use(
  cors({
    origin: corsOrigin,
    methods: ["GET", "POST", "DELETE", "PUT", "OPTIONS"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads if needed
app.use("/uploads", express.static("uploads"));

// Healthcheck
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", timestamp: new Date() });
});

// API Routes
app.use("/api", assignmentRoutes);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("❌ Global Server Error:", err);
  res.status(500).json({ success: false, error: err.message || "Internal Server Error" });
});

const startServer = async () => {
  try {
    // 1. Connect MongoDB
    await connectDB();

    // 2. Init WebSockets
    socketManager.init(server);
    console.log("🔌 Socket.IO Server initialized successfully");

    // 3. Launch BullMQ Worker
    const worker = initAssignmentWorker();
    console.log("👷 Background BullMQ Worker started successfully");

    // 4. Listen on PORT
    server.listen(PORT, () => {
      console.log(`🚀 VedaAI Backend running on http://localhost:${PORT}`);
      console.log(`📡 CORS configured for origin: ${corsOrigin}`);
    });

    // Handle shutdown
    const gracefulShutdown = async () => {
      console.log("🛑 Server shutting down gracefully...");
      await worker.close();
      server.close(() => {
        console.log("💤 HTTP server closed. Exit.");
        process.exit(0);
      });
    };

    process.on("SIGTERM", gracefulShutdown);
    process.on("SIGINT", gracefulShutdown);
  } catch (error) {
    console.error("❌ Failed to start VedaAI server:", error);
    process.exit(1);
  }
};

startServer();
