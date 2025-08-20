import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import type { HistoryMessage } from "../langchainService";

/**
 * Handles OpenAI models (GPT-3.5, GPT-4, GPT-5, etc.)
 */
export async function openaiChat(model: string, message: string, conversationHistory: HistoryMessage[]) {
  // Map UI-friendly names to actual OpenAI API model IDs
  const modelMapping: Record<string, string> = {
    "gpt-5": "gpt-5",               // Replace with correct ID if OpenAI renames
    "gpt-4": "gpt-4",
    "gpt-3.5": "gpt-3.5-turbo",     // ✅ FIX: gpt-3.5 maps to gpt-3.5-turbo
  };

  const resolvedModel = modelMapping[model] || "gpt-4";

  // GPT-5 rejects custom temperature → only allow for other models
  const options: { modelName: string; temperature?: number } = { modelName: resolvedModel };
  if (resolvedModel !== "gpt-5") {
    options.temperature = 0.7;
  }

  const chat = new ChatOpenAI(options);

  // Convert history into LangChain messages
  const historyMessages = (conversationHistory || []).map((msg: HistoryMessage) =>
    msg.role === "user" ? new HumanMessage(msg.content) : new AIMessage(msg.content)
  );

  const response = await chat.invoke([
    ...historyMessages,
    new HumanMessage(message),
  ]);

  return { success: true, message: { content: response.content } };
}
