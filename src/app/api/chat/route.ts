import { NextRequest, NextResponse } from 'next/server';
import { langChainService } from '@/services/langchainService';
import { Message } from '@/types';
import { config } from '../../../../config';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, files, conversationHistory } = body;

    if (!config.openai.apiKey || config.openai.apiKey === 'your_openai_api_key_here') {
      return NextResponse.json(
        { success: false, error: 'OpenAI API key not configured. Please update the config.ts file with your API key.' },
        { status: 500 }
      );
    }

    // Initialize LangChain service with the server API key
    langChainService.initialize(config.openai.apiKey);

    // Create the user message
    const userMessage: Message = {
      id: crypto.randomUUID(),
      content: message,
      role: 'user',
      timestamp: new Date(),
      files: files || [],
    };

    // Combine conversation history with the new message
    const allMessages = [...(conversationHistory || []), userMessage];

    // Generate AI response using LangChain
    const aiResponseContent = await langChainService.generateResponse(
      allMessages,
      'You are a helpful AI assistant. Be concise, friendly, and helpful in your responses.'
    );

    const aiResponse = {
      id: crypto.randomUUID(),
      content: aiResponseContent,
      role: 'assistant' as const,
      timestamp: new Date(),
    };

    return NextResponse.json({
      success: true,
      message: aiResponse,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process message. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Chat API is running',
    timestamp: new Date().toISOString(),
  });
}
