import { GoogleGenerativeAI } from "@google/generative-ai";
import { AssignmentInput } from "shared-types";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Helper to fetch file as buffer for multimodal input
async function fetchFileAsBase64(url: string): Promise<{ data: string; mimeType: string } | null> {
  try {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    const buffer = Buffer.from(response.data);
    const mimeType = (response.headers["content-type"] as string) || "application/octet-stream";
    return {
      data: buffer.toString("base64"),
      mimeType,
    };
  } catch (error) {
    console.error("⚠️ Failed to download uploadthing attachment for Gemini multimodal feed:", error);
    return null;
  }
}

// Robust JSON extraction and parsing utility
function cleanAndParseJSON(rawText: string): any {
  let cleaned = rawText.trim();
  
  // Remove markdown JSON codeblock fences if present
  cleaned = cleaned.replace(/^```json\s*/i, "");
  cleaned = cleaned.replace(/^```\s*/i, "");
  cleaned = cleaned.replace(/```\s*$/i, "");
  cleaned = cleaned.trim();
  
  // Extract only the inner JSON object boundary to strip away any preambles or postambles
  const startIdx = cleaned.indexOf("{");
  const endIdx = cleaned.lastIndexOf("}");
  
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  } else {
    throw new Error("Could not locate valid JSON boundaries '{ ... }' inside the model output.");
  }
  
  try {
    return JSON.parse(cleaned);
  } catch (parseError: any) {
    console.error("⚠️ Direct JSON parsing failed:", parseError.message);
    
    // Attempt minor recovery for common LLM quirks (e.g. trailing commas, curly quotes)
    try {
      const repaired = cleaned
        .replace(/,\s*([}\]])/g, "$1") // Remove trailing commas
        .replace(/[\u201C\u201D]/g, '"'); // Convert smart quotes
      
      const parsed = JSON.parse(repaired);
      console.log("✨ Successfully recovered and parsed JSON via secondary recovery filter!");
      return parsed;
    } catch (repairError: any) {
      console.error("❌ Secondary JSON repair filter failed.");
      throw new Error(`Malformed JSON response: ${parseError.message}`);
    }
  }
}

// Quota error detection helper
function isQuotaError(error: any): boolean {
  const message = (error.message || "").toLowerCase();
  const status = error.status || error.statusCode || error.status_code;
  return (
    status === 429 ||
    message.includes("429") ||
    message.includes("quota exceeded") ||
    message.includes("resourceexhausted") ||
    message.includes("too many requests") ||
    message.includes("resource has been exhausted")
  );
}

export const generateAssessmentPaper = async (
  config: AssignmentInput
): Promise<any> => {
  if (!GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY in environment variables.");
  }

  // Map question configurations to structured instruction text
  const sectionsDetails = config.questionConfig
    .map((cfg, idx) => {
      const char = String.fromCharCode(65 + idx); // Section A, B, C...
      return `- Section ${char}: Title: "${cfg.type}", Question count: ${cfg.count}, Marks per question: ${cfg.marks}. Ensure each question has a difficulty value ("Easy", "Moderate", "Challenging") and a complete step-by-step model answer inside the "answer" field.`;
    })
    .join("\n");

  const systemPrompt = `You are an expert academic assessment creator.
RETURN ONLY VALID JSON MATCHING THE EXACT SCHEMA SPECIFIED.
DO NOT RETURN MARKDOWN BLOCKS (DO NOT WRAP IN \`\`\`json ... \`\`\`).
DO NOT RETURN CODE FENCES.
DO NOT RETURN ANY CONVERSATIONAL TEXT, PREAMBLES, EXPLANATIONS, OR POSTAMBLES.
STRICT JSON OUTPUT ONLY.

Requirements:
1. Title of the assignment: "${config.title}"
2. Subject: "${config.subject}"
3. Class/Grade: "${config.class}"
4. Generate sections based on these configs:
${sectionsDetails}
5. Total Marks must equal the sum of all question marks in all sections.
6. Provide a rich model answer key for each question inside the "answer" field of that question. Make answers accurate, structured, and complete.

Your output JSON must strictly match this structure:
{
  "title": "String title",
  "sections": [
    {
      "title": "Section A",
      "instruction": "Attempt all questions in this section",
      "questions": [
        {
          "question": "What is electroplating?",
          "difficulty": "Easy",
          "marks": 2,
          "answer": "Electroplating is the process of depositing a thin layer of metal on the surface..."
        }
      ]
    }
  ],
  "totalMarks": 12
}
`;

  let prompt = `Create an academic exam paper for ${config.subject}, class ${config.class} with the title "${config.title}".\n`;
  if (config.instructions) {
    prompt += `Additional Instructions from teacher:\n"${config.instructions}"\n`;
  }

  const parts: any[] = [];

  // Check if there is an attachment context file
  if (config.fileUrl) {
    console.log(`📎 Fetching upload context file: ${config.fileUrl}`);
    const fileData = await fetchFileAsBase64(config.fileUrl);
    if (fileData) {
      parts.push({
        inlineData: {
          data: fileData.data,
          mimeType: fileData.mimeType,
        },
      });
      prompt += `\nCRITICAL: Base the questions and answers on the provided document/image content. Ensure questions test the terms, data, and concepts present in the uploaded material.`;
    }
  }

  // Combine system prompt instructions and request instructions into one robust text part
  const finalPrompt = `${systemPrompt}\n\nUser Request:\n${prompt}`;
  parts.push({ text: finalPrompt });

  // Resilience and retry settings
  const retries = 3;
  const backoffDelays = [1000, 2000, 4000];
  const modelsToTry = ["gemini-2.5-flash", "gemini-2.0-flash"]; // ONLY valid models, removed gemini-1.5-flash which causes 404
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    console.log(`🤖 [Model Config] Active model: ${modelName}`);
    const model = genAI.getGenerativeModel({
      model: modelName,
    });

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        console.log(`📡 [Attempt ${attempt + 1}/${retries}] Dispatching payload to ${modelName}...`);

        // Timeout promise: reject if it takes longer than 30s
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Gemini API call timed out after 30 seconds")), 30000)
        );

        // API execution promise
        const generatePromise = model.generateContent({
          contents: [
            {
              role: "user",
              parts,
            },
          ],
        });

        // Race the API call against the timeout limit
        const result: any = await Promise.race([generatePromise, timeoutPromise]);
        
        const responseText = result.response.text();
        console.log(`📝 [Success] Response received successfully using active model: ${modelName}`);

        // Clean, boundary-extract, and parse JSON safely
        const parsedData = cleanAndParseJSON(responseText);
        
        console.log(`✅ [Final Outcome] Successfully generated structured paper using ${modelName} on attempt ${attempt + 1}`);
        return parsedData;

      } catch (error: any) {
        lastError = error;
        
        // Handle Quota Limit immediately
        if (isQuotaError(error)) {
          console.error(`🚨 [Quota Exhaustion] 429 Too Many Requests detected under model: ${modelName}. Stopping retries immediately.`);
          throw new Error("AI service quota exceeded. Please try again later.");
        }

        console.error(`⚠️ [Failure] Attempt ${attempt + 1} with ${modelName} failed. Reason: ${error.message || error}`);

        // If it's a JSON parse error or service error, log it and perform exponential backoff
        if (error.message && error.message.includes("Malformed JSON")) {
          console.error(`❌ [Parse Failure] Raw text could not be mapped to exact schema structure.`);
        }

        if (attempt < retries - 1) {
          const delayMs = backoffDelays[attempt];
          console.log(`⏳ [Backoff] Waiting ${delayMs / 1000}s before attempting retry ${attempt + 2}...`);
          await delay(delayMs);
        }
      }
    }
    console.warn(`⚠️ [Model Exhausted] Model ${modelName} failed all ${retries} attempts. Transitioning to fallback...`);
  }

  // If we reach here, all attempts across both models have failed
  console.error("❌ [E2E Failure] All configured Gemini models and retries failed:", lastError);
  throw new Error(lastError?.message || "AI service is currently busy. Please try regenerating in a few moments.");
};
