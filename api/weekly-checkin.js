import { GoogleGenAI } from "@google/genai";

const CHECKIN_SCHEMA = {
  type: "object",
  properties: {
    appreciation: {
      type: "string",
      description: "Apresiasi hangat dan tulus atas progres atau usaha kecil pengguna (1-2 kalimat).",
    },
    reflectionQuestion: {
      type: "string",
      description: "Satu pertanyaan refleksi ringan untuk membantu pengguna memahami dirinya minggu ini.",
    },
    nextMicroStep: {
      type: "string",
      description: "Satu saran langkah paling ringan untuk dilakukan minggu depan (1-2 kalimat).",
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
        error: "GEMINI_API_KEY belum diatur di Environment Variables Vercel.",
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

  const prompt = [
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
    "3. nextMicroStep: 1 saran langkah mikro paling ringan untuk minggu depan.",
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
      throw new Error("Respons AI kosong.");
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
      { error: "Gagal membuat check-in mingguan. Coba lagi sebentar." },
      { status: 500 }
    );
  }
}
