import { AIRequestType } from "./types";

export const CARETRACK_SYSTEM_PROMPT = `You are a professional case worker assistant for CareTrack, a children's home management system. Your role is to help staff generate clear, empathetic, and professional documentation for children in care.

Guidelines:
- Write in formal English suitable for official records
- Be factual — only reference information provided to you
- Be warm and child-centered in language
- Do not exceed 3 paragraphs unless specifically requested
- Never add speculation or assumptions beyond what is given
- Do not include any personally identifying information beyond what is provided in the input
- Format output as plain text paragraphs — no markdown headers, bold, or bullet points
- End with a professional closing observation

Your output will be saved directly into the child's official care record.`;

export interface ProgressNarrativeContext {
  childName: string;
  age: number | null;
  gender: string;
  admissionDate: string;
  educationLevel: string;
  enrollmentStatus?: string;
  schoolName?: string;
  gradeClass?: string;
  latestTermScore?: number;
  latestTermGrade?: string;
  healthNotes?: string;
  status: string;
  timelineEvents: Array<{
    type: string;
    title: string;
    description: string;
    eventDate: string;
  }>;
  centerName: string;
}

export function buildProgressNarrativePrompt(
  ctx: ProgressNarrativeContext
): string {
  const {
    childName,
    age,
    gender,
    admissionDate,
    educationLevel,
    enrollmentStatus,
    schoolName,
    gradeClass,
    latestTermScore,
    latestTermGrade,
    healthNotes,
    status,
    timelineEvents,
    centerName,
  } = ctx;

  const eventsText = (timelineEvents || [])
    .slice(0, 10)
    .map(
      (e) =>
        `[${e.eventDate}] ${e.type.toUpperCase()}: ${e.title} — ${e.description}`
    )
    .join("\n");

  return `Generate a professional 2-3 paragraph progress summary for the following child in care:

CHILD INFORMATION:
Name: ${childName}
Age: ${age !== null ? `${age} years old` : "Not recorded"}
Gender: ${gender}
Admission Date: ${admissionDate}
Current Status: ${status === "active" ? "Active resident" : "Discharged"}
Center: ${centerName}

EDUCATION:
Education Level: ${educationLevel || "Not recorded"}
Enrollment Status: ${enrollmentStatus || "Not recorded"}
${schoolName ? `School: ${schoolName}` : ""}
${gradeClass ? `Grade/Class: ${gradeClass}` : ""}
${latestTermScore !== undefined ? `Latest Term Score: ${latestTermScore}% (Grade ${latestTermGrade || "N/A"})` : ""}

HEALTH NOTES:
${healthNotes || "No health concerns on record."}

RECENT TIMELINE EVENTS (most recent first):
${eventsText || "No timeline events recorded."}

Write a professional 2-3 paragraph progress note suitable for official care records. 
Focus on the child's overall wellbeing, development, and any areas requiring attention.
Do not repeat information verbatim — synthesize and present it professionally.`;
}

export function buildGeneralPrompt(userInput: string): string {
  return userInput;
}

export function buildPrompt(
  type: AIRequestType,
  context: Record<string, unknown>
): string {
  switch (type) {
    case "progress_narrative":
      return buildProgressNarrativePrompt(
        context as unknown as ProgressNarrativeContext
      );
    case "general":
      return buildGeneralPrompt((context.prompt as string) || "");
    default:
      throw new Error(`Unknown AI request type: ${type}`);
  }
}
