import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "15mb" }));

  // API Route: Generate meeting agenda from document upload
  app.post("/api/generate-agenda", async (req: express.Request, res: express.Response) => {
    try {
      const { textContent, customPrompt } = req.body;
      if (!textContent) {
        return res.status(400).json({ error: "Missing document content." });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze the following document or text and construct a highly professional, well-structured meeting agenda.
Identify the main topics or points of discussion, suggest reasonable segment durations, assign a presenter/owner to each topic, and list the key stakeholders mentioned or inferred.

${customPrompt ? `Special instructions from the user:\n${customPrompt}\n` : ""}

Document/Text Content:
"${textContent}"`,
        config: {
          systemInstruction: "You are an expert agricultural farm management planner. Your goal is to analyze farm management documentation, planting schedules, or harvest logs. Identify key farm tasks, field labor or machinery assignments, allocate logical time slots for farm activities, and ensure the agenda supports efficient farm operations.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedTitle: { type: Type.STRING, description: "Descriptive title for the overall meeting" },
              suggestedDuration: { type: Type.INTEGER, description: "Total duration in minutes calculated as the sum of all topic durations plus any buffer" },
              stakeholders: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: "The full name of the stakeholder" },
                    role: { type: Type.STRING, description: "The title or functional role of this stakeholder (e.g. Lead Dev, VP of Product, QA Lead)" }
                  },
                  required: ["name", "role"]
                }
              },
              topics: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Name/title of discussion topic" },
                    duration: { type: Type.INTEGER, description: "Time to spend on this topic in minutes" },
                    owner: { type: Type.STRING, description: "The name of the stakeholder presenting or leading this topic (must correspond to one of the stakeholders name)" },
                    description: { type: Type.STRING, description: "Brief description of topics to cover, goals or desired outcomes of this segment." }
                  },
                  required: ["title", "duration", "owner", "description"]
                }
              }
            },
            required: ["suggestedTitle", "suggestedDuration", "stakeholders", "topics"]
          }
        }
      });

      const resultText = response.text;
      if (!resultText) {
        throw new Error("No response received from GenAI model");
      }

      const agendaData = JSON.parse(resultText);
      res.json(agendaData);
    } catch (error: any) {
      console.error("Error in generate-agenda:", error);
      res.status(500).json({ error: error?.message || "Failed to generate agenda." });
    }
  });

  // API Route: AI Facilitator Chatbot
  app.post("/api/chat", async (req: express.Request, res: express.Response) => {
    try {
      const { messages, currentAgenda } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Messages array is required." });
      }

      // Format conversation history for Gemini's stateless array format
      const formattedHistory = messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));

      // Summarize current agenda status to inject context
      const agendaSnippet = currentAgenda 
        ? `Current Active Meeting Agenda Configuration:
- Title: ${currentAgenda.title}
- Total Duration: ${currentAgenda.duration} minutes
- Stakeholders list: ${currentAgenda.stakeholders?.map((s: any) => `${s.name} (${s.role})`).join(", ")}
- Agenda Topics:
${currentAgenda.topics?.map((t: any, idx: number) => `   ${idx + 1}. [${t.duration} min] "${t.title}" (Presenter: ${t.owner}) - Goal: ${t.description}`).join("\n")}`
        : "No agenda has been generated or created yet. Encourage the user to upload or paste a document on the left panel to begin!";

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: formattedHistory,
        config: {
          systemInstruction: `You are "AgroAgenda Co-Pilot", an elite agricultural management coach and farm team collaboration guide.
Your role:
- Answer questions structure, efficiency, timing, agricultural best practices, and operations strategies.
- Actively advise on adjusting topics in the active farm plan agenda context.
- Be friendly, concise, professional, and scannable. Use clear markdown spacing and bold keys.

Context:
${agendaSnippet}

Keep suggestions practical, constructive, and oriented towards efficient farm work.`
        }
      });

      res.json({ content: response.text });
    } catch (error: any) {
      console.error("Error in AI Chat:", error);
      res.status(500).json({ error: error?.message || "Failed to parse chatbot prompt." });
    }
  });

  // Vite Asset serving as middleware in development or direct static serving in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
