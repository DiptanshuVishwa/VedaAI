# VedaAI — AI Assessment Creator Platform

VedaAI is a production-grade, full-stack AI-powered Assessment Creator platform that allows teachers to generate structured, professional, multi-page exam question papers with corresponding Model Answer Keys instantly. 

Powered by **Gemini 2.5 Flash**, **BullMQ asynchronous workers**, **Redis Cloud**, and **WebSockets**, VedaAI streamlines high-fidelity, scalable assessment workflows with a gorgeous, dark minimal grayscale user interface.

---

## 🚀 Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS (v4), Zustand (State Management), Socket.IO Client, Framer Motion (Animations), Lucide Icons.
- **Backend**: Node.js, Express.js, TypeScript, MongoDB Atlas (Mongoose ODM), Redis Cloud, BullMQ (Job Queues), Socket.IO (WebSockets), PDFKit (PDF Document Layout Engine).
- **AI Service**: Google Gemini 2.5 Flash API (`@google/generative-ai` SDK).
- **Monorepo Build System**: PNPM Workspaces & Turborepo.

---

## 🗺️ System Architecture Flow

```mermaid
graph TD
    A[Teacher Submits Form] -->|1. POST Request| B[Express API Server]
    B -->|2. Validate Payload via Zod| C[Save Base Assignment in MongoDB]
    C -->|3. Enqueue Job| D[BullMQ Queue]
    D -->|4. Persist Job State| E[(Redis Cloud)]
    F[Background Worker Thread] -->|5. Dequeue & Process| D
    F -->|6. Call Gemini 2.5 Flash API| G(Gemini Multi-Modal API)
    G -->|7. Return Structured JSON| F
    F -->|8. Render PDF via PDFKit| H[Save local A4 PDF File]
    F -->|9. Save structured Paper| I[(MongoDB Atlas)]
    F -->|10. Stream Progress Events| J[Socket.IO Server]
    J -->|11. WebSockets Broadcast| K[Next.js Client UI]
```

---

## 📡 WebSocket Event Flow & Stepper Progression

```mermaid
sequenceDiagram
    participant UI as Next.js UI (Zustand)
    participant Socket as Socket.IO Hub
    participant Queue as BullMQ Worker
    participant DB as MongoDB Atlas

    UI->>Socket: Join room (join-assignment: id)
    Queue->>Socket: Emit generation:started (Progress 10%)
    Socket->>UI: Update Stepper "Setting up AI Parameters..."
    Queue->>Socket: Emit generation:processing (Progress 30%)
    Socket->>UI: Update Stepper "Calling Gemini API..."
    Queue->>Socket: Emit generation:structuring (Progress 60%)
    Socket->>UI: Update Stepper "Validating JSON Schema..."
    Queue->>Socket: Emit generation:pdf (Progress 80%)
    Socket->>UI: Update Stepper "Rendering PDF sheet..."
    Queue->>DB: Save GeneratedPaper & update status to completed
    Queue->>Socket: Emit generation:completed (Progress 100% with Data)
    Socket->>UI: Renders beautiful Exam Paper page!
```

---

## 🛠️ Local Development Setup

### Prerequisites
- Node.js (>= 18.0.0)
- PNPM installed globally (`npm install -g pnpm`)

### 1. Installation
Clone the project and run pnpm installation in the root directory:
```bash
pnpm install
```

### 2. Environment Configurations

#### Backend `.env`
Create `apps/backend/.env` with the following variables:
```ini
PORT=5000
NODE_ENV=development
GEMINI_API_KEY=your_gemini_api_key
MONGO_URI=your_mongodb_atlas_uri
REDIS_URL=your_redis_cloud_url
UPLOADTHING_TOKEN=your_uploadthing_token
UPLOADTHING_APP_ID=your_uploadthing_app_id
JWT_SECRET=vedaai_super_secret_key
FRONTEND_URL=http://localhost:3000
```

#### Frontend `.env.local`
Create `apps/frontend/.env.local` with the following variables:
```ini
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### 3. Run Dev Servers Concurrently
Start Next.js frontend, Express API server, and the BullMQ background worker concurrently:
```bash
pnpm dev
```
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

---

## 💾 Database Schema Design

### 1. Assignment Schema (`AssignmentModel`)
```typescript
{
  title: String,
  subject: String,
  class: String,
  dueDate: String, // ISO String Format
  instructions: String,
  questionConfig: [
    { type: String, count: Number, marks: Number }
  ],
  status: "queued" | "started" | "processing" | "structuring" | "pdf" | "completed" | "failed",
  fileUrl: String, // Optional uploaded PDF/image context
  fileName: String
}
```

### 2. GeneratedPaper Schema (`GeneratedPaperModel`)
```typescript
{
  assignmentId: ObjectId (ref: "Assignment"),
  title: String,
  sections: [
    {
      title: String,
      instruction: String,
      questions: [
        { question: String, difficulty: "Easy" | "Moderate" | "Challenging", marks: Number, answer: String }
      ]
    }
  ],
  totalMarks: Number,
  pdfUrl: String // Serves local API streaming endpoint
}
```

---

## 📝 Gemini AI Prompt Strategy

To enforce absolute reliability, Gemini 2.5 Flash is configured to run with `responseMimeType: "application/json"`. The backend injects a structured system instruction:

```
You are an expert assessment creator.
Return ONLY valid JSON matching the exact schema specified.
Do NOT return markdown blocks (do not wrap in ```json ... ```).
Do NOT return explanations or conversational text.
...
```

This guarantees the worker receives pure, structured JSON containing both multi-tier questions and rich step-by-step model answers, removing the risk of parsing markdown tags or conversational hallucinated prefixes.

---

## 📄 PDF Generation Specifications (PDFKit)

Exam sheets are generated strictly on the server using **PDFKit** to maintain professional, pixel-perfect margins (A4 format). 
- Custom bordered section banners (e.g., Section A).
- Dedicated Name, Roll Number, and Section lines inside a rectangular borders.
- Accurate pagination ("Page X of Y") computed dynamically using buffered page ranges.
- Dedicated model **Answer Key** printed on a fresh page at the end of the document.

---

## ☁️ Production Deployment Guide

### 1. Frontend (Vercel)
Deploy `apps/frontend` to Vercel:
- **Build Command**: `pnpm build`
- **Output Directory**: `.next`
- Configure Env Variables:
  ```ini
  NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
  NEXT_PUBLIC_SOCKET_URL=https://your-backend.onrender.com
  ```

### 2. Backend API & WebSockets (Render)
Deploy `apps/backend` as a **Web Service** on Render:
- **Build Command**: `pnpm build`
- **Start Command**: `pnpm start`
- Configure Env Variables:
  ```ini
  FRONTEND_URL=https://your-frontend.vercel.app
  ```

### 3. Background Queue Worker (Render Background Service)
Deploy the background BullMQ thread as a separate Render **Background Service** (or let it run inside the same backend web service process for consolidated scaling since they boot dynamically together!).
