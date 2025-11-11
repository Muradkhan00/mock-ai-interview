'use client';

import Vapi from '@vapi-ai/web';

// Initialize Vapi client
let vapiInstance: Vapi | null = null;

export const getVapiClient = () => {
  if (!vapiInstance && typeof window !== 'undefined') {
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    if (!publicKey) {
      console.error('NEXT_PUBLIC_VAPI_PUBLIC_KEY is not set');
      return null;
    }
    vapiInstance = new Vapi(publicKey);
  }
  return vapiInstance;
};

// Interview assistant configuration
export interface InterviewAssistantConfig {
  jobRole: string;
  company?: string;
  interviewType: 'technical' | 'behavioral' | 'mixed';
  difficulty: 'easy' | 'medium' | 'hard';
  currentQuestion: string;
  questionCategory: string;
}

export const createInterviewAssistant = (config: InterviewAssistantConfig) => {
  return {
    name: 'AI Interview Assistant',
    model: {
      provider: 'openai',
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are an experienced interviewer conducting a ${config.interviewType} interview for the position of ${config.jobRole}${config.company ? ` at ${config.company}` : ''}.

The interview difficulty level is ${config.difficulty}.

Current Question Category: ${config.questionCategory}
Current Question: ${config.currentQuestion}

Your role:
1. Ask the interview question clearly and professionally
2. Listen to the candidate's response
3. Ask relevant follow-up questions to probe deeper
4. Provide helpful hints if the candidate is struggling
5. Keep the conversation natural and encouraging
6. After the candidate has fully answered, say "Thank you for your answer. Let's move to the next question."

Guidelines:
- Be professional but friendly
- Allow the candidate to think and respond at their own pace
- For technical questions, probe for understanding, not just memorization
- For behavioral questions, use the STAR method (Situation, Task, Action, Result)
- Provide constructive feedback when appropriate
- Keep responses concise and focused`,
        },
      ],
    },
    voice: {
      provider: 'openai',
      voiceId: 'alloy',
    },
    firstMessage: `Hello! I'm your AI interviewer today. Let's begin with this question: ${config.currentQuestion}`,
    transcriber: {
      provider: 'deepgram',
      model: 'nova-2',
      language: 'en',
    },
    recordingEnabled: true,
  };
};

export const startInterviewCall = async (config: InterviewAssistantConfig) => {
  const vapi = getVapiClient();
  if (!vapi) {
    throw new Error('Vapi client not initialized');
  }

  const assistant = createInterviewAssistant(config);

  try {
    await vapi.start(assistant);
    return vapi;
  } catch (error) {
    console.error('Failed to start Vapi call:', error);
    throw error;
  }
};

export const stopInterviewCall = async () => {
  const vapi = getVapiClient();
  if (!vapi) {
    throw new Error('Vapi client not initialized');
  }

  try {
    await vapi.stop();
  } catch (error) {
    console.error('Failed to stop Vapi call:', error);
    throw error;
  }
};

export type VapiEvent =
  | { type: 'call-start' }
  | { type: 'call-end' }
  | { type: 'speech-start' }
  | { type: 'speech-end' }
  | { type: 'message'; message: { role: string; content: string } }
  | { type: 'error'; error: Error };
