/**
 * Placeholder for Anthropic Claude.
 * When you add Anthropic SDK, wire it here.
 */
import type { HistoryMessage } from "../langchainService";

export async function anthropicChat(model: string, message: string, conversationHistory: HistoryMessage[]) {
    return { success: false, error: `Claude model ${model} not yet supported.` };
  }