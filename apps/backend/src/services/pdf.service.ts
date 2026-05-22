import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { GeneratedPaperData } from "shared-types";

// Ensure local pdf directory exists
const PDF_DIR = path.join(process.cwd(), "uploads", "pdfs");
if (!fs.existsSync(PDF_DIR)) {
  fs.mkdirSync(PDF_DIR, { recursive: true });
}

export const generatePdfFile = async (
  assignmentId: string,
  paper: GeneratedPaperData,
  metadata: { subject: string; class: string; timeAllowed?: string }
): Promise<string> => {
  const filePath = path.join(PDF_DIR, `${assignmentId}.pdf`);
  
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
        bufferPages: true, // Crucial for "Page X of Y" total calculations
      });

      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      // --- PAGE HEADER BLOCK ---
      doc.font("Helvetica-Bold").fontSize(18).text("Delhi Public School, Sector-4, Bokaro", {
        align: "center",
      });
      doc.moveDown(0.3);
      
      doc.font("Helvetica-Bold").fontSize(13).text(`Subject: ${metadata.subject}`, {
        align: "center",
      });
      doc.moveDown(0.2);
      
      doc.font("Helvetica-Bold").fontSize(12).text(`Class: ${metadata.class}`, {
        align: "center",
      });
      doc.moveDown(0.8);

      // --- INSTRUCTIONS & TIMING HEADER ---
      // Line separator
      doc.lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
      doc.moveDown(0.4);

      const timeAllowedText = metadata.timeAllowed || "45 minutes";
      const totalMarksText = `Maximum Marks: ${paper.totalMarks}`;

      const initialY = doc.y;
      doc.font("Helvetica-Bold").fontSize(10).text(`Time Allowed: ${timeAllowedText}`, 50, initialY);
      doc.text(totalMarksText, 545 - doc.widthOfString(totalMarksText), initialY);
      doc.moveDown(0.8);

      doc.font("Helvetica-Oblique").fontSize(10).text("All questions are compulsory unless stated otherwise.", 50, doc.y);
      doc.moveDown(0.8);

      // --- STUDENT DETAILS BOX ---
      const detailsY = doc.y;
      doc.lineWidth(0.5);
      doc.rect(50, detailsY, 495, 45).stroke();
      doc.font("Helvetica").fontSize(10);
      
      doc.text("Name: _________________________________", 60, detailsY + 10);
      doc.text("Roll Number: ________________________", 60, detailsY + 28);
      doc.text("Class: 5th Section: _____________", 330, detailsY + 28);
      
      doc.y = detailsY + 45;
      doc.moveDown(1.5);

      // --- RENDER SECTIONS AND QUESTIONS ---
      let questionIndexGlobal = 1;

      paper.sections.forEach((section) => {
        // Prevent layout overlap using automatic newlines
        doc.moveDown(1);
        
        // Draw Section Box Banner
        const sectionHeaderY = doc.y;
        doc.fillColor("#F3F4F6").rect(50, sectionHeaderY, 495, 24).fill();
        doc.fillColor("#000000").font("Helvetica-Bold").fontSize(11).text(
          section.title,
          60,
          sectionHeaderY + 6
        );

        doc.y = sectionHeaderY + 24;
        doc.moveDown(0.5);

        // Section Instruction
        doc.font("Helvetica-Oblique").fontSize(9.5).text(section.instruction, 50, doc.y);
        doc.moveDown(0.8);

        // Section Questions
        section.questions.forEach((q) => {
          doc.font("Helvetica").fontSize(10);
          const qText = `${questionIndexGlobal}. [${q.difficulty}] ${q.question}`;
          const qMarks = `[${q.marks} Mark${q.marks > 1 ? "s" : ""}]`;

          // Check if we need a page break to avoid split questions
          if (doc.y > 700) {
            doc.addPage();
          }

          const qY = doc.y;
          // Left side: Question text with wrapping
          doc.text(qText, 50, qY, { width: 400 });
          // Right side: Marks tag
          doc.font("Helvetica-Bold").text(qMarks, 545 - doc.widthOfString(qMarks), qY);
          
          doc.y = Math.max(doc.y, qY + 15); // Adjust cursor after question
          doc.moveDown(0.6);
          
          questionIndexGlobal++;
        });
      });

      doc.moveDown(1);
      doc.font("Helvetica-Bold").fontSize(10).text("End of Question Paper", { align: "center" });

      // --- ANSWER KEY SECTION ---
      doc.addPage(); // Print answer key on a fresh page
      
      doc.font("Helvetica-Bold").fontSize(14).text("Answer Key", { align: "left" });
      doc.moveDown(0.5);
      doc.lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
      doc.moveDown(1);

      let ansIndex = 1;
      paper.sections.forEach((section) => {
        section.questions.forEach((q) => {
          if (doc.y > 720) {
            doc.addPage();
          }

          doc.font("Helvetica-Bold").fontSize(10).text(`${ansIndex}. Question: `, 50, doc.y, { continued: true });
          doc.font("Helvetica-Oblique").text(q.question);
          doc.moveDown(0.2);

          doc.font("Helvetica").fontSize(9.5).text(`Answer: ${q.answer || "N/A"}`, 65, doc.y, { width: 480 });
          doc.moveDown(0.8);

          ansIndex++;
        });
      });

      // --- PAGE NUMBERS FOOTER (Buffered approach) ---
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        doc.font("Helvetica").fontSize(8).fillColor("#9CA3AF");
        const pageText = `Page ${i + 1} of ${range.count}`;
        doc.text(pageText, 50, 785, { align: "center", width: 495 });
      }

      doc.end();

      writeStream.on("finish", () => {
        console.log(`📄 Generated PDF saved successfully at: ${filePath}`);
        resolve(filePath);
      });

      writeStream.on("error", (err) => {
        console.error("❌ PDF Stream Writer error:", err);
        reject(err);
      });
    } catch (error) {
      console.error("❌ PDF Builder runtime error:", error);
      reject(error);
    }
  });
};
