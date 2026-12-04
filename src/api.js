// ============================================================
// api.js — client wrapper for the /api/chat server function
// ============================================================
// The browser never sees the Gemini key: it posts the persona id
// and conversation to /api/chat (api/chat.js), which calls Gemini
// server-side with GEMINI_API_KEY.
// ============================================================

/**
 * Send a message as the given persona.
 *
 * @param {string} personaId   - Key into personas (anshuman | abhimanyu | kshitij)
 * @param {Array}  history     - Prior turns: [{role, parts: [{text}]}]
 * @param {string} userMessage - The current user message
 * @returns {Promise<string>}  - The model's text response
 */
export async function sendMessage(personaId, history, userMessage) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ personaId, history, message: userMessage }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data.reply;
}
