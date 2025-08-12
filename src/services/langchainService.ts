import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';
import { ChatFile, Message } from '@/types';

class LangChainService {
  private model: ChatOpenAI;
  private isInitialized = false;

  constructor() {
    // Initialize with a placeholder - will be set when API key is available
    this.model = new ChatOpenAI({
      modelName: 'gpt-4',
      temperature: 0.7,
      maxTokens: 1000,
    });
  }

  initialize(apiKey: string) {
    this.model = new ChatOpenAI({
      openAIApiKey: apiKey,
      modelName: 'gpt-4',
      temperature: 0.7,
      maxTokens: 1000,
    });
    this.isInitialized = true;
  }

  private convertMessagesToLangChain(messages: Message[]) {
    return messages.map((msg) => {
      if (msg.role === 'user') {
        let content = msg.content;
        
        // Add file information to user messages
        if (msg.files && msg.files.length > 0) {
          const fileInfo = msg.files.map(file => 
            `[File: ${file.name} (${this.formatFileSize(file.size)})]`
          ).join('\n');
          content = `${content}\n\nAttached files:\n${fileInfo}`;
        }
        
        return new HumanMessage(content);
      } else if (msg.role === 'assistant') {
        return new AIMessage(msg.content);
      }
      return null;
    }).filter((msg): msg is HumanMessage | AIMessage => msg !== null);
  }

  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  async generateResponse(
    messages: Message[],
    systemPrompt?: string
  ): Promise<string> {
    if (!this.isInitialized) {
      throw new Error('LangChain service not initialized. Please provide OpenAI API key.');
    }

    try {
      // Convert messages to LangChain format
      const langChainMessages = this.convertMessagesToLangChain(messages);
      
      // Add system message if provided
      const allMessages = systemPrompt 
        ? [new SystemMessage(systemPrompt), ...langChainMessages]
        : langChainMessages;

      // Create the chain
      const chain = RunnableSequence.from([
        this.model,
        new StringOutputParser(),
      ]);

      // Generate response
      const response = await chain.invoke(allMessages);
      
      return response;
    } catch (error) {
      console.error('Error generating response:', error);
      throw new Error('Failed to generate AI response. Please check your API key and try again.');
    }
  }

  async processFileContent(file: ChatFile): Promise<string> {
    // This is a placeholder for file processing
    // In a real implementation, you would:
    // 1. Read the file content
    // 2. Extract text from PDFs, images, etc.
    // 3. Return the processed content
    
    return `File "${file.name}" has been processed. Content analysis would be implemented here.`;
  }

  isReady(): boolean {
    return this.isInitialized;
  }
}

// Export singleton instance
export const langChainService = new LangChainService();
