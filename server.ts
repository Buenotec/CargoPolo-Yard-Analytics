import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini AI Client lazily with correct telemetry header
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Server-side Gemini proxy for custom data engineering analysis
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { customLogData, contextPrompt } = req.body;

    if (!customLogData) {
      return res.status(400).json({ error: "customLogData is required" });
    }

    const ai = getGeminiClient();

    const systemInstruction = `
      Você é um Engenheiro de Dados especialista em Logística e Gestão de Pátio (YMS - Yard Management Systems).
      Sua função é analisar as linhas de registro logística fornecidas no formato CSV, auditar os tempos calculados, extrair dados sobre entidades e retornar uma resposta analítica clara em formato Markdown.

      Sempre responda em Português brasileiro (pt-BR).
      Sua análise deve conter:
      1. Auditoria de Tempos Calculados: Compare horários (EntradaPortaria, SaidaPortaria, Descarga, FimDescarga, etc.) com as métricas TMD, TMC, TMP.
      2. Auditoria de Campos Faltantes: Identifique se há colunas desnecessárias ou dados vazios importantes.
      3. Recomendações de Ação: O que o operador de pátio ou a CargoPolo devem fazer para evitar esses atrasos ou sanar as inconsistências.
    `;

    const userPrompt = `
      Aqui está a linha de dados logística para analisar:
      ${customLogData}

      Contexto ou foco da análise solicitado pelo usuário:
      ${contextPrompt || "Análise geral de integridade e tempos."}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.2, // low temperature for consistent data engineering reasoning
      },
    });

    const outputText = response.text || "Não foi possível obter uma resposta do modelo Gemini.";
    res.json({ analysis: outputText });
  } catch (error: any) {
    console.error("Gemini analysis failed:", error);
    res.status(500).json({ error: error.message || "Failed to analyze data" });
  }
});

// Setup state persistence for multi-user/multi-machine sync
const STATE_FILE = path.join(process.cwd(), "state-persistence.json");

app.get("/api/shared-state", (req, res) => {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const content = fs.readFileSync(STATE_FILE, "utf-8").trim();
      if (content) {
        try {
          const parsed = JSON.parse(content);
          return res.json(parsed);
        } catch (parseErr) {
          console.error("Corrupted state file detected, resetting file:", parseErr);
          try {
            fs.unlinkSync(STATE_FILE);
          } catch (unlinkErr) {
            console.error("Failed to delete corrupted state file:", unlinkErr);
          }
        }
      }
    }
    return res.json({ status: "empty", message: "No persistent state saved yet" });
  } catch (error: any) {
    console.error("Error loading shared state:", error);
    res.status(500).json({ error: "Failed to load shared state" });
  }
});

app.post("/api/shared-state", (req, res) => {
  try {
    const stateData = req.body;
    fs.writeFileSync(STATE_FILE, JSON.stringify(stateData, null, 2), "utf-8");
    res.json({ status: "success", timestamp: new Date().toISOString() });
  } catch (error: any) {
    console.error("Error saving shared state:", error);
    res.status(500).json({ error: "Failed to save shared state" });
  }
});

// App Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Setup Vite or Static File Server
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
