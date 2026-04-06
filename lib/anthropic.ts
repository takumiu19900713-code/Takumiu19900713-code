import Anthropic from "@anthropic-ai/sdk";

// Singleton client – reused across all server-side API route calls
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const MODEL = "claude-opus-4-6";
