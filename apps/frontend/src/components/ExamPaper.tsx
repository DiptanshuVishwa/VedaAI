"use client";

import { GeneratedPaper, Section } from "shared-types";
import { useState } from "react";
import { Eye, EyeOff, BookOpen } from "lucide-react";

interface ExamPaperProps {
  paper: GeneratedPaper;
  subject: string;
  classNameLabel: string;
}

export default function ExamPaper({ paper, subject, classNameLabel }: ExamPaperProps) {
  const [showAnswerKey, setShowAnswerKey] = useState(true);

  return (
    <div className="space-y-6">
      {/* Action panel */}
      <div className="flex items-center justify-between p-4 rounded-2xl glass-card bg-zinc-900/60 border border-zinc-800/80">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-orange-500" />
          <span className="text-sm font-semibold text-zinc-200">Assessment Preview Options</span>
        </div>
        <button
          onClick={() => setShowAnswerKey(!showAnswerKey)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-800 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-semibold transition-all duration-200"
        >
          {showAnswerKey ? (
            <>
              <EyeOff className="w-4 h-4 text-zinc-400" />
              <span>Hide Answer Key</span>
            </>
          ) : (
            <>
              <Eye className="w-4 h-4 text-orange-500" />
              <span>Show Answer Key</span>
            </>
          )}
        </button>
      </div>

      {/* The Printable Exam Sheet Card */}
      <div className="w-full max-w-4xl mx-auto p-8 md:p-12 bg-white text-zinc-900 rounded-3xl border border-zinc-200 shadow-2xl exam-sheet-container select-text select-none md:select-text">
        
        {/* --- PAGE HEADER BLOCK --- */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-black font-serif">
            Delhi Public School, Sector-4, Bokaro
          </h1>
          <h2 className="text-base md:text-lg font-bold text-zinc-800 uppercase tracking-wider">
            Subject: {subject}
          </h2>
          <h3 className="text-sm md:text-md font-bold text-zinc-600">
            Class: {classNameLabel}
          </h3>
        </div>

        {/* --- INSTRUCTIONS & TIMING HEADER --- */}
        <div className="mt-8 pt-4 border-t-2 border-zinc-900 flex flex-col md:flex-row md:items-center justify-between text-sm font-bold gap-2">
          <span>Time Allowed: 45 minutes</span>
          <span className="text-zinc-800">Maximum Marks: {paper.totalMarks}</span>
        </div>

        <div className="mt-4 text-xs font-semibold text-zinc-600 italic">
          All questions are compulsory unless stated otherwise.
        </div>

        {/* --- STUDENT DETAILS BOX --- */}
        <div className="mt-6 p-4 border border-zinc-900 rounded-md grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-bold select-none">
          <div className="space-y-3">
            <div>Name: <span className="font-normal text-zinc-400">_________________________________</span></div>
            <div>Roll Number: <span className="font-normal text-zinc-400">________________________</span></div>
          </div>
          <div className="flex md:items-end justify-start md:justify-end">
            <div>Class: 5th Section: <span className="font-normal text-zinc-400">_____________</span></div>
          </div>
        </div>

        {/* --- SECTIONS AND QUESTIONS --- */}
        <div className="mt-10 space-y-8">
          {paper.sections.map((section: Section, sectionIdx: number) => {
            const char = String.fromCharCode(65 + sectionIdx); // Section A, B, C...
            return (
              <div key={section.title} className="space-y-4">
                
                {/* Section Header Box */}
                <div className="px-4 py-2.5 bg-zinc-100/90 border border-zinc-200/70 rounded-lg flex items-center justify-between select-none">
                  <h3 className="text-base font-extrabold text-black font-serif">
                    Section {char} — {section.title}
                  </h3>
                </div>

                {/* Section Instruction */}
                <p className="text-xs font-semibold text-zinc-600 italic select-none">
                  {section.instruction}
                </p>

                {/* Section Questions */}
                <ol className="divide-y divide-zinc-100">
                  {section.questions.map((q, qIdx) => (
                    <li key={qIdx} className="py-4 flex items-start justify-between gap-4 text-sm leading-relaxed">
                      <div className="flex-1">
                        <span className="font-bold mr-1.5">{qIdx + 1}.</span>
                        <span className="text-zinc-500 font-bold mr-1.5 select-none">[{q.difficulty}]</span>
                        <span className="text-zinc-900 font-medium">{q.question}</span>
                      </div>
                      <div className="flex-shrink-0 font-bold text-zinc-800 text-xs whitespace-nowrap select-none">
                        [{q.marks} Mark{q.marks > 1 ? "s" : ""}]
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center text-xs font-bold uppercase tracking-wider text-zinc-500 border-b border-zinc-200 pb-4 select-none">
          End of Question Paper
        </div>

        {/* --- ANSWER KEY SECTION --- */}
        {showAnswerKey && (
          <div className="mt-12 pt-8 border-t-2 border-dashed border-zinc-300">
            <h3 className="text-lg font-extrabold text-black font-serif mb-4 flex items-center gap-2">
              <span>Answer Key</span>
            </h3>
            
            <div className="space-y-6">
              {paper.sections.flatMap((sec) => sec.questions).map((q, idx) => (
                <div key={idx} className="text-sm space-y-1">
                  <div className="font-bold text-zinc-950">
                    {idx + 1}. Question: <span className="font-semibold text-zinc-700 italic">{q.question}</span>
                  </div>
                  <div className="text-zinc-800 leading-relaxed pl-4 border-l-2 border-zinc-350">
                    <span className="font-bold text-xs text-zinc-500 uppercase tracking-widest block mb-0.5">Answer:</span>
                    {q.answer || "No model answer provided."}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
