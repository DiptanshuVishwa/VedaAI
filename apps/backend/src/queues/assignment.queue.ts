import { Queue } from "bullmq";
import { redisConnection } from "../config/redis";

export const assignmentQueue = new Queue("generate-assignment", {
  connection: redisConnection,
});

export const addAssignmentToQueue = async (assignmentId: string, payload: any) => {
  await assignmentQueue.add(
    "generate",
    { assignmentId, payload },
    {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 5000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    }
  );
  console.log(`📥 Successfully added assignment job for assignmentId: ${assignmentId}`);
};
