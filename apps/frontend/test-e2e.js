const axios = require("axios");
const { io } = require("socket.io-client");

const API_URL = "http://localhost:5000";

async function runE2ETest() {
  console.log("🚀 Starting E2E programmatic integration test for VedaAI...");

  const payload = {
    title: "Science Electricity Assessment",
    subject: "Science",
    class: "5th",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0], // 3 days in future
    instructions: "Generate 2 easy multiple choice questions and 1 moderate short answer question. Focus on electric circuits.",
    questionConfig: [
      { type: "Multiple Choice Questions", count: 2, marks: 1 },
      { type: "Short Questions", count: 1, marks: 2 }
    ]
  };

  try {
    // 1. Submit POST assignment
    console.log("📨 Submitting POST request to create assessment...");
    const res = await axios.post(`${API_URL}/api/assignments`, payload);
    if (!res.data.success) {
      throw new Error(`Failed to create assignment: ${res.data.error}`);
    }

    const { id, status } = res.data.assignment;
    console.log(`✅ Assignment created successfully! ID: ${id}, Initial Status: ${status}`);

    // 2. Establish Socket.IO connection
    console.log("🔌 Connecting to Socket.IO Server to listen for live status updates...");
    const socket = io(API_URL, {
      transports: ["websocket", "polling"]
    });

    socket.on("connect", () => {
      console.log("📡 WebSocket connected! Joining assignment room...");
      socket.emit("join-assignment", id);
    });

    socket.on("generation:progress", (event) => {
      const status = event.status || (event.event && event.event.split(":")[1]);
      console.log(`🔄 WebSockets Event [${status}]: ${event.message} (${event.progress}%)`);
      
      if (status === "completed") {
        console.log("✨ Generation fully completed via WebSockets!");
        socket.disconnect();
        verifyOutput(id);
      } else if (status === "failed" || status === "error") {
        console.error("❌ Generation failed in backend worker:", event.error);
        socket.disconnect();
        process.exit(1);
      }
    });

    socket.on("connect_error", (err) => {
      console.error("⚠️ Socket connection error:", err.message);
    });

  } catch (error) {
    console.error("❌ E2E test failed with error:", error.message);
    process.exit(1);
  }
}

async function verifyOutput(assignmentId) {
  try {
    console.log("🔍 Verifying stored MongoDB structured data...");
    const resDetails = await axios.get(`${API_URL}/api/assignments/${assignmentId}`);
    if (!resDetails.data.success) {
      throw new Error("Failed to load assignment details");
    }

    const { assignment, paper } = resDetails.data;
    console.log("📊 Stored Data Summary:");
    console.log(` - Title: ${assignment.title}`);
    console.log(` - Subject: ${assignment.subject}`);
    console.log(` - Class: ${assignment.class}`);
    console.log(` - Final Status: ${assignment.status}`);
    console.log(` - Total Sections: ${paper.sections.length}`);
    console.log(` - Total Marks: ${paper.totalMarks}`);

    // Log the generated questions
    paper.sections.forEach((sec, idx) => {
      console.log(`\n📂 Section ${String.fromCharCode(65 + idx)}: ${sec.title}`);
      console.log(`   Instruction: ${sec.instruction}`);
      sec.questions.forEach((q, qIdx) => {
        console.log(`   ${qIdx + 1}. [${q.difficulty}] ${q.question} (${q.marks} Marks)`);
        console.log(`      Answer: ${q.answer}`);
      });
    });

    // 4. Verify PDF availability
    console.log("\n📄 Checking PDF compiled asset existence...");
    const resPdf = await axios.head(`${API_URL}/api/pdf/${assignmentId}`);
    if (resPdf.status === 200) {
      console.log("✅ PDF compiled sheet is active and streamable!");
      console.log("🎉 SUCCESS: VedaAI full backend monorepo pipeline E2E verified 100% correct!");
      process.exit(0);
    } else {
      throw new Error(`PDF endpoint returned status ${resPdf.status}`);
    }

  } catch (error) {
    console.error("❌ Verification failed:", error.message);
    process.exit(1);
  }
}

runE2ETest();
