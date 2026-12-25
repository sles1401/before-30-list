import { GoogleGenAI } from "@google/genai";

const CHECKIN_SCHEMA = {
  type: "object",
  properties: {
    appreciation: {
      type: "string",
      description: "Warm, sincere appreciation for the user's progress or small effort (1-2 sentences).",
    },
    reflectionQuestion: {
      type: "string",
      description: "One gentle reflection question to help the user understand their week.",
    },
    nextMicroStep: {
      type: "string",
      description: "One super light micro-step suggestion for next week (1-2 sentences).",
    },
  },
  required: ["appreciation", "reflectionQuestion", "nextMicroStep"],
};

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return Response.json(
      {
        code: "MISSING_API_KEY",
        error: "GEMINI_API_KEY is not configured in Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const completed = Number(body.completed || 0);
  const total = Number(body.total || 0);
  const focusTitles = Array.isArray(body.focusTitles)
    ? body.focusTitles.slice(0, 5).join("; ")
    : "";
  const recentWins = Array.isArray(body.recentWins)
    ? body.recentWins.slice(0, 5).join("; ")
    : "";
  const userNote = typeof body.note === "string" ? body.note.trim().slice(0, 240) : "";
  const lang = body.lang === "en" ? "en" : "id";

  const prompt =
    lang === "en"
      ? [
          "You are a warm, supportive, non-judgmental weekly reflection friend for someone in their 20s building life from zero before 30.",
          `Current main checklist progress: ${completed} of ${total} goals completed.`,
          focusTitles ? `Goals marked as This Month's Focus: ${focusTitles}.` : "No Focus goals selected yet.",
          recentWins ? `Recent Small Wins: ${recentWins}.` : "No Small Wins logged this week yet.",
          userNote ? `User's note this week: "${userNote}".` : "",
          "Provide:",
          "1. appreciation: warm appreciation (even if progress is 0, appreciate them showing up for check-in).",
          "2. reflectionQuestion: 1 gentle, clarifying reflection question.",
          "3. nextMicroStep: 1 super light micro-step suggestion for next week.",
          "Write in friendly, natural English.",
        ]
          .filter(Boolean)
          .join("\n")
      : [
          "Kamu adalah teman refleksi mingguan yang hangat, suportif, dan tidak menghakimi untuk seseorang berusia 20-an yang sedang membangun hidup dari nol sebelum 30.",
          `Progres checklist utama saat ini: ${completed} dari ${total} target selesai.`,
          focusTitles
            ? `Target yang sedang jadi Fokus Bulan Ini: ${focusTitles}.`
            : "Pengguna belum menandai Fokus Bulan Ini.",
          recentWins
            ? `Kemenangan kecil (Small Wins) terbaru: ${recentWins}.`
            : "Belum ada catatan Small Wins minggu ini.",
          userNote ? `Curhat/catatan pengguna minggu ini: "${userNote}".` : "",
          "Berikan:",
          "1. appreciation: apresiasi hangat (meski progresnya masih 0, hargai niatnya untuk check-in).",
          "2. reflectionQuestion: 1 pertanyaan refleksi yang lembut dan bikin berpikir jernih.",
          "3. nextMicroStep: 1 saran langkah mikro paling ringan untuk dilakukan minggu depan.",
          "Gunakan Bahasa Indonesia yang santai dan akrab.",
        ]
          .filter(Boolean)
          .join("\n");

  try {
    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: CHECKIN_SCHEMA,
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error("Empty AI response.");
    }

    const parsed = JSON.parse(rawText);
    return Response.json({
      checkin: {
        appreciation: String(parsed.appreciation || "").trim(),
        reflectionQuestion: String(parsed.reflectionQuestion || "").trim(),
        nextMicroStep: String(parsed.nextMicroStep || "").trim(),
      },
    });
  } catch (err) {
    console.error("Gemini weekly-checkin error:", err);
    return Response.json(
      { error: lang === "en" ? "Failed to generate weekly check-in. Please try again." : "Gagal membuat check-in mingguan. Coba lagi sebentar." },
      { status: 500 }
    );
  }
}
