import { GoogleGenAI } from "@google/genai";

const ALLOWED_CATEGORIES = ["momentum", "eksplorasi", "finansial", "kesehatan"];

const GOAL_SCHEMA = {
  type: "object",
  properties: {
    goals: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "Judul target singkat dan jelas dalam Bahasa Indonesia (maks 80 karakter)",
          },
          desc: {
            type: "string",
            description: "Langkah awal yang realistis dan ramah pemula dalam Bahasa Indonesia (1-2 kalimat)",
          },
          category: {
            type: "string",
            enum: ALLOWED_CATEGORIES,
            description: "Salah satu dari: momentum, eksplorasi, finansial, kesehatan",
          },
        },
        required: ["title", "desc", "category"],
      },
    },
  },
  required: ["goals"],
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

  const mood = typeof body.mood === "string" ? body.mood.trim().slice(0, 240) : "";
  const category = ALLOWED_CATEGORIES.includes(body.category) ? body.category : "all";
  const lang = body.lang === "en" ? "en" : "id";
  const existingTitles = Array.isArray(body.existingTitles)
    ? body.existingTitles.slice(0, 20).join(", ")
    : "";

  const prompt =
    lang === "en"
      ? [
          "You are a warm, realistic, grounded mentor for someone in their early-to-mid 20s who feels like they are starting from zero before turning 30.",
          "Generate exactly 3 realistic, low-cost or free, non-intimidating goal ideas they can start slowly.",
          category !== "all"
            ? `All 3 goals must belong to category: ${category}.`
            : "Vary categories across: momentum, eksplorasi, finansial, kesehatan.",
          mood
            ? `User's current mood/context: "${mood}".`
            : "User context: wants to build momentum and self-confidence from scratch.",
          existingTitles ? `Avoid repeating or closely matching these existing goals: ${existingTitles}.` : "",
          "Write in natural, encouraging, practical English.",
        ]
          .filter(Boolean)
          .join("\n")
      : [
          "Kamu adalah mentor yang hangat, realistis, dan membumi untuk anak muda usia awal–pertengahan 20-an yang merasa sedang mulai dari nol (0 besar) sebelum usia 30 tahun.",
          "Buatkan tepat 3 ide target/hal baru yang realistis, biaya ringan/gratis, tidak mengintimidasi, dan bisa langsung dimulai pelan-pelan.",
          category !== "all"
            ? `Semua 3 target harus masuk kategori: ${category}.`
            : "Variasikan kategori di antara: momentum, eksplorasi, finansial, kesehatan.",
          mood
            ? `Konteks/mood pengguna saat ini: "${mood}".`
            : "Konteks pengguna: ingin membangun momentum dan kepercayaan diri dari nol.",
          existingTitles
            ? `Hindari mengulang atau terlalu mirip dengan target yang sudah ada ini: ${existingTitles}.`
            : "",
          "Gunakan Bahasa Indonesia yang santai, suportif, dan praktis.",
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
        schema: GOAL_SCHEMA,
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error("Respons AI kosong.");
    }

    const parsed = JSON.parse(rawText);
    const goals = Array.isArray(parsed.goals)
      ? parsed.goals.slice(0, 3).map((g) => ({
          title: String(g.title || "").trim().slice(0, 120),
          desc: String(g.desc || "").trim().slice(0, 280),
          category: ALLOWED_CATEGORIES.includes(g.category) ? g.category : "momentum",
        }))
      : [];

    return Response.json({ goals });
  } catch (err) {
    console.error("Gemini generate-goal error:", err);
    return Response.json(
      { error: "Gagal menghasilkan ide goal dari AI. Coba lagi sebentar." },
      { status: 500 }
    );
  }
}
