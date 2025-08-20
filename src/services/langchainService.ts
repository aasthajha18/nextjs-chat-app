import { runWithProvider } from "../services/providers/providerFactory";

/**
 * Generic entry point — UI calls this via API route.
 */
export interface HistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function runChat(message: string, conversationHistory: HistoryMessage[], model: string) {
  try {
    return await runWithProvider(model, message, conversationHistory);
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    console.error("Chat service error:", err);
    return { success: false, error: errorMessage };
  }
}
