import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

export const redisConnection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null, // Critical for BullMQ compatibility
  enableReadyCheck: false,
});

redisConnection.on("connect", () => {
  console.log("🚀 Connected to Redis Cloud successfully");
});

redisConnection.on("error", (error) => {
  console.error("❌ Redis connection error:", error);
});
