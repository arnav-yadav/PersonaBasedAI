# Assignment 01 — Persona-Based AI Chatbot 🤖

**Course:** GenAI   
**Tech Stack:** Vanilla JS, Vite, CSS3 (Glassmorphism design), Google Gemini Flash API via a Vercel serverless function

---

## 🎯 Project Overview
This project fulfills the requirements for Assignment 01: building a working AI chatbot providing realistic conversations with three Scaler personalities:
1. **Anshuman Singh**
2. **Abhimanyu Saxena**
3. **Kshitij Mishra**

Every concept taught in the lecture regarding system prompting has been rigorously applied. This includes deep persona descriptions, few-shot examples, Chain-of-Thought (CoT) instructions, and strict output constraints.

---

## 🚀 Key Features

* **Three Unique Personas:** Seamlessly switch between the co-founders and instructors. Each possesses specifically engineered knowledge boundaries, communication styles, and constraints.
* **Annotated System Prompts:** Hand-engineered prompts tailored via online research of their public posts and interview styles. (Please see `prompts.md` for in-depth `// WHY:` annotations).
* **Premium UI/UX:** Built with a modern dark glassmorphism design system, dynamic styling based on the active persona, and responsive chat bubbles.
* **Robust Error Handling:** Designed with non-blocking asynchronous interactions, catching API errors gracefully and showing UI Toast notifications rather than crashing the client.
* **⭐ Additional Feature — Persistent Caching:** Custom functionality was integrated utilizing browser `localStorage` to cache conversation history. Switching between personas retains and isolated previous interactions seamlessly, allowing users to pause and resume multi-agent conversations without context leakage.

---

## 📂 Required Submissions & Code Structure

| File | Requirement Fulfilled |
|------|---------|
| `src/personas.js` | Contains the three heavily researched system prompts, constraints, and CoT logic in source code. |
| `api/chat.js` | Server-side Gemini call (Vercel function). Holds `GEMINI_API_KEY`, looks up the persona prompt by id, and validates input sizes. |
| `src/api.js` | Client wrapper that posts to `/api/chat`; the browser never sees the key. |
| `vite.config.js` | Serves `/api/chat` during `npm run dev`. |
| `src/main.js` | Front-end controller handling DOM logic, active switching, and the **Caching Addition**. |
| `prompts.md` | Required assignment documentation explaining the exact prompt engineering rationale. |
| `reflection.md` | Final assignment reflection regarding what worked and lessons regarding the GIGO principle. |

---

## ⚙️ How to Review Locally

The app is not currently deployed (see Security note below). To run it locally:

1. **Clone and Install:**
   ```bash
   git clone https://github.com/arnav-yadav/PersonaBasedAI.git
   cd PersonaBasedAI
   npm install
   ```

2. **Configure API Key:**
   Create a `.env` file in the root directory (using `.env.example` as a template) and add your free Google AI Studio key:
   ```plaintext
   GEMINI_API_KEY=your_actual_key_here
   ```

3. **Start the Web Server:**
   ```bash
   npm run dev
   ```
   *The server will typically become available instantly at `http://localhost:5173/`*

---

## 🔒 Security note

The first version called Gemini from the browser with a `VITE_GEMINI_API_KEY`. Vite inlines every `VITE_` variable into the public JavaScript bundle, so the key was readable by anyone who opened the site. It was scraped and abused, and Google suspended the project. The fix:

- The key is now `GEMINI_API_KEY` (no `VITE_` prefix) and is read only in `api/chat.js`, on the server.
- The client sends a persona id, not a system prompt, so the endpoint can only chat as the three personas.
- Message length (2,000 chars) and history (last 20 turns) are capped.
- The old key and project were deleted.

To deploy on Vercel, set `GEMINI_API_KEY` in the project's environment variables. Restrict the key to the Generative Language API and set a quota cap. The endpoint has no per-user rate limiting yet.
