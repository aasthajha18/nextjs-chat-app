import { openaiChat } from "../providers/openaiProvider";
import { anthropicChat } from "../providers/anthropicProvider";
import type { HistoryMessage } from "../langchainService";

/**
 * Factory to choose correct provider for the selected model
 */
export async function runWithProvider(model: string, message: string, conversationHistory: HistoryMessage[]) {
  if (model.startsWith("gpt")) {
    return openaiChat(model, message, conversationHistory);
  }

  if (model.startsWith("claude")) {
    return anthropicChat(model, message, conversationHistory);
  }

  return { success: false, error: `Unsupported provider for model: ${model}` };
}
