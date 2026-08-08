import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini AI SDK (Lazy or guarded)
const getGeminiAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

// Healthcheck API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "PediPredict AI", timestamp: new Date().toISOString() });
});

// AI Pediatric Dental Assistant Endpoint
app.post("/api/gemini/assistant", async (req, res) => {
  try {
    const { message, history, role, patientContext } = req.body;

    const ai = getGeminiAI();
    
    // System Instruction for Pediatric Dental AI Behavior Assistant
    const systemInstruction = `
You are PediPredict AI Assistant, an expert pediatric dental behavior management specialist and clinical child psychologist assistant.
You provide evidence-based guidance for pediatric dentists, dental assistants, and parents.
Key domain knowledge:
- Frankl Behavior Rating Scale (Class 1: Definitely Negative, Class 2: Slightly Negative, Class 3: Slightly Positive, Class 4: Definitely Positive).
- Non-pharmacological behavior guidance (Tell-Show-Do, Voice Control, Positive Reinforcement, Distraction/VR, Parental Presence/Absence).
- Pharmacological & Sedation options (Nitrous Oxide/Oxygen inhalation, conscious oral sedation) for high anxiety or surgical procedures.
- Facial emotion micro-expressions & anxiety mismatch analysis (e.g. child masking fear).
User Role: ${role || 'DENTIST'}.
${patientContext ? `Current Patient Context: Name: ${patientContext.name}, Age: ${patientContext.age}, Risk Level: ${patientContext.riskLevel}` : ''}

Keep responses clear, reassuring, empathetic, practical, and formatted in clean markdown.
`;

    if (!ai) {
      // Intelligent clinical fallback response if API key is not configured
      return res.json({
        reply: `### Pediatric Behavior Guidance (Clinical Simulation)

**Topic**: ${message.substring(0, 60)}...

**Recommended Pediatric Approach**:
1. **Tell-Show-Do**: Describe the procedure in child-friendly language ("bumpy tooth tickler" for handpiece), show on a model or finger, then perform.
2. **Positive Reinforcement**: Verbally reward non-disruptive behavior every 30-60 seconds ("Great job holding your hands still!").
3. **Anxiety Mitigation**: For high anxiety or Frankl 1-2 ratings, consider **Nitrous Oxide/O₂ inhalation** (30-50% N₂O) to raise pain threshold and reduce gag reflex.
4. **Parental Sync**: Ensure parent reinforces calm demeanor in operatories.

*(Note: Provide your GEMINI_API_KEY in platform settings for live model generation).*`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ reply: response.text });
  } catch (err: any) {
    console.error("Gemini API error:", err);
    res.status(500).json({
      error: "Failed to generate AI response",
      details: err?.message || String(err)
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PediPredict AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
