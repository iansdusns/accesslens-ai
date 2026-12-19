import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer as createViteServer } from "vite";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please check your key in the Settings > Secrets panel."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function isDisallowedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "0.0.0.0" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }
  // Reject loopback, private, and link-local IPv4 literals
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  // Reject IPv6 loopback / unique local
  if (lower.startsWith("[::1]") || lower.startsWith("[fc") || lower.startsWith("[fd") || lower.startsWith("[fe80")) {
    return true;
  }
  return false;
}

function sanitizeAuditInput(raw: unknown): { text: string; kind: "url" | "snippet"; host?: string } | { error: string } {
  if (typeof raw !== "string") {
    return { error: "Please enter a website URL, UI description, or HTML snippet." };
  }
  const trimmed = raw.trim();
  if (trimmed.length < 3) {
    return { error: "Input is too short. Enter a URL like https://example.edu or describe your interface." };
  }
  if (trimmed.length > 6000) {
    return { error: "Input is too long. Please keep it under 6,000 characters." };
  }

  // Detect URL-like input
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed) && !trimmed.includes(" ")) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      return { error: "That URL does not look valid. Check the format and try again." };
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { error: "Only http:// and https:// web addresses are supported." };
    }
    if (isDisallowedHost(parsed.hostname)) {
      return { error: "Private, local, and internal network addresses cannot be audited." };
    }
    return { text: parsed.toString(), kind: "url", host: parsed.hostname };
  }

  return { text: trimmed, kind: "snippet" };
}

const AUDIT_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string", description: "Short human-readable name for the audited interface." },
    subtitle: { type: "string", description: "One-line description of what this UI component lets users do." },
    sourceLabel: { type: "string", description: "Domain or snippet summary shown below the title." },
    preview: {
      type: "object",
      properties: {
        heading: { type: "string" },
        denseBody: { type: "string", description: "Original dense or jargon-heavy paragraph (1-2 sentences)." },
        plainBody: { type: "string", description: "Clear plain-English rewrite (1-2 sentences)." },
        ctaLabel: { type: "string" },
        secondaryAction: { type: "string" },
        errorBefore: { type: "string", description: "Vague/color-only error or status message." },
        errorAfter: { type: "string", description: "Accessible icon+text status/error message." },
        imageAlt: { type: "string", description: "Descriptive contextual alt-text for the main visual." },
        imageFilename: { type: "string", description: "Example raw filename before fix, e.g. hero_banner_final.jpg" },
      },
      required: [
        "heading",
        "denseBody",
        "plainBody",
        "ctaLabel",
        "secondaryAction",
        "errorBefore",
        "errorAfter",
        "imageAlt",
        "imageFilename",
      ],
    },
    issues: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          category: {
            type: "string",
            enum: ["screen-reader", "contrast", "cognitive"],
          },
          targetSlot: {
            type: "string",
            enum: ["alt", "labels", "contrast", "cognitive"],
          },
          title: { type: "string" },
          plainDescription: { type: "string" },
          wcagCriterion: { type: "string" },
          scoreImpact: { type: "integer" },
          beforeLabel: { type: "string" },
          afterLabel: { type: "string" },
          htmlSnippet: { type: "string" },
          fixButtonLabel: { type: "string" },
        },
        required: [
          "id",
          "category",
          "targetSlot",
          "title",
          "plainDescription",
          "wcagCriterion",
          "scoreImpact",
          "beforeLabel",
          "afterLabel",
          "htmlSnippet",
          "fixButtonLabel",
        ],
      },
    },
    baseScore: { type: "integer" },
    screenReaderBefore: { type: "string", description: "Exact awkward transcript a blind user hears before fixes." },
    screenReaderAfter: { type: "string", description: "Clear, helpful screen-reader transcript after all fixes." },
  },
  required: [
    "title",
    "subtitle",
    "sourceLabel",
    "preview",
    "issues",
    "baseScore",
    "screenReaderBefore",
    "screenReaderAfter",
  ],
};

const FIX_SCHEMA = {
  type: "object",
  properties: {
    afterLabel: { type: "string", description: "Improved accessible copy or description." },
    htmlSnippet: { type: "string", description: "Copyable, standards-compliant HTML/ARIA fix snippet." },
    plainDescription: { type: "string", description: "Short plain-English explanation of why this helps real users." },
    wcagCriterion: { type: "string", description: "Specific WCAG 2.2 criterion e.g. WCAG 2.2 AA 1.1.1" },
  },
  required: ["afterLabel", "htmlSnippet", "plainDescription", "wcagCriterion"],
};

function mapGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : "Unexpected server error.";
  if (msg.includes("GEMINI_API_KEY")) {
    return { status: 503, message: msg };
  }
  if (msg.includes("API_KEY_INVALID") || msg.includes("400")) {
    return {
      status: 400,
      message: "The API key appears invalid. Please verify it in the Settings > Secrets panel.",
    };
  }
  if (msg.includes("PERMISSION_DENIED") || msg.includes("403")) {
    return {
      status: 403,
      message: "Access was denied by the AI service. Please check your key in the Settings > Secrets panel.",
    };
  }
  if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) {
    return {
      status: 429,
      message: "AI request limit reached. Wait a moment and try again, or upgrade your API key in Settings > Secrets.",
    };
  }
  return { status: 502, message: "Could not complete the AI audit right now. Please try again." };
}

app.post("/api/audit", async (req, res) => {
  const sanitized = sanitizeAuditInput(req.body?.input);
  if ("error" in sanitized) {
    res.status(400).json({ error: sanitized.error });
    return;
  }

  try {
    const ai = getGeminiClient();
    const prompt =
      sanitized.kind === "url"
        ? `Create a realistic, empathetic WCAG 2.2 accessibility audit preview for the public web interface at "${sanitized.text}" (host: ${sanitized.host}). Produce exactly 4 distinct high-impact barriers covering targetSlot values "alt", "labels", "contrast", and "cognitive" so each fix maps visibly to the interactive preview card. Keep baseScore between 42 and 58, and make scoreImpact values sum so baseScore + sum equals roughly 95-98. Note clearly in sourceLabel that this is a simulated UX pattern audit for ${sanitized.host}.`
        : `Audit the following user-submitted UI description or HTML snippet for real-world WCAG 2.2 accessibility and empathy barriers:\n\n${sanitized.text}\n\nProduce exactly 4 distinct high-impact barriers covering targetSlot values "alt", "labels", "contrast", and "cognitive" so each fix maps visibly to the interactive preview card. Keep baseScore between 38 and 60, and make scoreImpact values sum so baseScore + sum equals roughly 95-98.`;

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction:
        "You are AccessLens AI, a humane web accessibility specialist. Write in clear, plain English free of robotic jargon. Generate realistic, copyable semantic HTML/ARIA snippets. Avoid markdown code fences inside JSON strings. Ensure every barrier directly improves life for blind, low-vision, color-blind, or neurodivergent users.",
      input: prompt,
      generation_config: { thinking_level: "low" },
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: AUDIT_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: "AI returned an empty audit response. Please try again." });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({ report: parsed });
  } catch (err) {
    console.error("Error in /api/audit:", err);
    const { status, message } = mapGeminiError(err);
    res.status(status).json({ error: message });
  }
});

app.post("/api/fix", async (req, res) => {
  const { issueTitle, category, beforeLabel, currentSnippet, contextTitle } = req.body ?? {};
  if (typeof issueTitle !== "string" || typeof beforeLabel !== "string" || issueTitle.trim().length < 2) {
    res.status(400).json({ error: "Invalid fix request payload." });
    return;
  }

  try {
    const ai = getGeminiClient();
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction:
        "You are AccessLens AI, an accessibility remediation expert. Return a fresh, even clearer, empathetic alternative fix with clean semantic HTML/ARIA and plain-English explanation. Avoid markdown code fences inside JSON string values.",
      input: [
        `UI context: ${String(contextTitle ?? "Web Interface").slice(0, 200)}`,
        `Barrier: ${issueTitle.slice(0, 200)}`,
        `Category: ${String(category ?? "screen-reader").slice(0, 50)}`,
        `Current broken state: ${beforeLabel.slice(0, 600)}`,
        `Current snippet: ${String(currentSnippet ?? "").slice(0, 800)}`,
        "Generate an improved accessible replacement, a clean copyable HTML/ARIA snippet, a concise explanation, and the WCAG 2.2 criterion.",
      ].join("\n"),
      generation_config: { thinking_level: "low" },
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: FIX_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: "AI returned an empty fix response." });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({ fix: parsed });
  } catch (err) {
    console.error("Error in /api/fix:", err);
    const { status, message } = mapGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.use((_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AccessLens AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
