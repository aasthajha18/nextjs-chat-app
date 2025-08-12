// Example configuration file
// Copy this to config.ts and update with your actual values

export const config = {
  // Chat API Configuration
  chat: {
    // OpenAI Configuration (example)
    // openai: {
    //   apiKey: process.env.OPENAI_API_KEY,
    //   model: process.env.OPENAI_MODEL || 'gpt-4',
    // },

    // Anthropic Configuration (example)
    // anthropic: {
    //   apiKey: process.env.ANTHROPIC_API_KEY,
    //   model: process.env.ANTHROPIC_MODEL || 'claude-3-sonnet-20240229',
    // },

    // File upload settings
    fileUpload: {
      maxSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
      allowedTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'text/csv',
        'application/json',
        'application/xml',
      ],
    },
  },

  // UI Configuration
  ui: {
    theme: {
      defaultMode: 'system' as 'light' | 'dark' | 'system',
    },
    sidebar: {
      defaultOpen: true,
      width: 320,
    },
  },

  // Development settings
  development: {
    enableMockResponses: process.env.NODE_ENV === 'development',
    mockResponseDelay: 1000, // ms
  },
};
