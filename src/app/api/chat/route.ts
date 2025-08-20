import { NextRequest, NextResponse } from 'next/server';
import { runChat } from '@/services/langchainService';  // 👈 FIXED

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, conversationId, files, model, conversationHistory } = body;

    // Call runChat instead of "langChainService"
    const result = await runChat(message, conversationHistory, model);

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error("API error:", err);
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
