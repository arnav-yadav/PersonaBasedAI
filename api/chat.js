// ============================================================
// api/chat.js — server-side Gemini proxy (Vercel serverless function)
// ============================================================
// The Gemini key lives only on the server (GEMINI_API_KEY, no VITE_
// prefix), so it never ships in the browser bundle.
// The client sends a persona id, not a system prompt, so this endpoint
// can only chat as one of the three personas — it is not a general
// proxy for the key. History and message sizes are capped.
// ============================================================

import { GoogleGenerativeAI } from "@google/generative-ai";
import { personas } from "../src/personas.js";

const MODEL = "gemini-flash-latest";
const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_TURNS = 20;
const MAX_OUTPUT_TOKENS = 4000; // same as the original client-side setting

export function validate(body) {
  const { personaId, history = [], message } = body || {};
  if (!Object.hasOwn(personas, personaId)) return "Unknown persona.";
  if (typeof message !== "string" || !message.trim()) return "Message is required.";
  if (message.length > MAX_MESSAGE_CHARS) return `Message is longer than ${MAX_MESSAGE_CHARS} characters.`;
  if (!Array.isArray(history)) return "History must be an array.";
  const ok = history.every(
    (t) =>
      (t?.role === "user" || t?.role === "model") &&
      Array.isArray(t.parts) &&
      t.parts.every((p) => typeof p?.text === "string" && p.text.length <= 8000)
  );
  if (!ok) return "Malformed history.";
  return null;
}

export async function chat({ personaId, history = [], message }, apiKey) {
  const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({
    model: MODEL,
    systemInstruction: personas[personaId].systemPrompt,
  });
  const session = model.startChat({
    history: history.slice(-MAX_HISTORY_TURNS),
    generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS, temperature: 0.85 },
  });
  const result = await session.sendMessage(message);
  return result.response.text();
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "Server is missing GEMINI_API_KEY." });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  const problem = validate(body);
  if (problem) return res.status(400).json({ error: problem });

  try {
    const reply = await chat(body, apiKey);
    return res.status(200).json({ reply });
  } catch (err) {
    const status = /429|quota/i.test(err.message) ? 429 : 502;
    console.error("Gemini error:", err.message);
    return res.status(status).json({ error: status === 429 ? "Rate limit reached (429)." : "Upstream model error." });
  }
}
