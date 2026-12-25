import { GoogleGenAI } from "@google/genai";

const PLAN_SCHEMA = {
  type: "object",
  properties: {
    firstStep: {
      type: "string",
      description: "Satu langkah mikro paling gampang yang bisa dikerjakan hari ini dalam 10-15 menit.",
    },
    steps: {
      type: "array",
      items: {
        type: "string",
        description: "Langkah bertahap yang konkret, urut, dan realistis untuk pemula.",
      },
    },
    tip: {
      type: "string",
      description: "Satu tips singkat supaya tidak gampang menyerah atau kewalahan.",
    },
  },
  required: ["firstStep", "steps", "tip"],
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

  const title = typeof body.title === "string" ? body.title.trim().slice(0, 140) : "";
  const desc = typeof body.desc === "string" ? body.desc.trim().slice(0, 300) : "";
  const constraint = typeof body.constraint === "string" ? body.constraint.trim().slice(0, 200) : "";
  const lang = body.lang === "en" ? "en" : "id";

  if (!title) {
    return Response.json(
      { error: lang === "en" ? "Goal title is required." : "Judul target wajib diisi." },
      { status: 400 }
    );
  }

  const prompt =
    lang === "en"
      ? [
          "You are a patient, practical, realistic coach for someone in their 20s starting from zero.",
          `Goal to achieve: "${title}".`,
          desc ? `Goal details: "${desc}".` : "",
          constraint
            ? `User's current constraints: "${constraint}".`
            : "Assume limited time and budget, so keep steps light and low-friction.",
          "Break this goal down into:",
          "1. firstStep: 1 micro-step they can do today in 10–15 minutes.",
          "2. steps: 4 to 6 concrete, chronological, beginner-friendly steps.",
          "3. tip: 1 short anti-overwhelm tip when feeling lazy or stuck.",
          "Write in clear, encouraging, practical English.",
        ]
          .filter(Boolean)
          .join("\n")
      : [
          "Kamu adalah coach yang sabar, praktis, dan realistis untuk anak muda usia 20-an yang sedang mulai dari nol.",
          `Target yang ingin diwujudkan: "${title}".`,
          desc ? `Detail target: "${desc}".` : "",
          constraint
            ? `Batasan atau kondisi pengguna saat ini: "${constraint}".`
            : "Anggap pengguna punya waktu dan budget terbatas, jadi buat langkah yang ringan dan minim hambatan.",
          "Pecah target ini menjadi:",
          "1. firstStep: 1 langkah mikro yang bisa langsung dilakukan hari ini dalam 10–15 menit.",
          "2. steps: 4 sampai 6 langkah bertahap yang urut, konkret, dan tidak mengintimidasi.",
          "3. tip: 1 tips singkat anti-overwhelmed saat merasa malas atau bingung di tengah jalan.",
          "Gunakan Bahasa Indonesia yang santai, jelas, dan langsung bisa dipraktikkan.",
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
        schema: PLAN_SCHEMA,
      },
    });

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error("Respons AI kosong.");
    }

    const parsed = JSON.parse(rawText);
    const steps = Array.isArray(parsed.steps)
      ? parsed.steps
          .slice(0, 6)
          .map((s) => String(s || "").trim().slice(0, 220))
          .filter(Boolean)
      : [];

    return Response.json({
      plan: {
        firstStep: String(parsed.firstStep || "").trim().slice(0, 240),
        steps: steps.map((text) => ({ text, done: false })),
        tip: String(parsed.tip || "").trim().slice(0, 240),
      },
    });
  } catch (err) {
    console.error("Gemini generate-plan error:", err);
    return Response.json(
      { error: "Gagal membuat action plan dari AI. Coba lagi sebentar." },
      { status: 500 }
    );
  }
}
