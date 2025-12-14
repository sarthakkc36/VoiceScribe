import { useMutation } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { OpenRouterRequest, OpenRouterResponse } from '../types/transcript';

const OPENROUTER_API_KEY = Constants.expoConfig?.extra?.openRouterApiKey || process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || '';
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

/**
 * Hook for generating summaries using OpenRouter ChatGPT
 */
export function useSummary() {
  const generateSummaryMutation = useMutation({
    mutationFn: async (transcriptText: string): Promise<string> => {
      try {
        const request: OpenRouterRequest = {
          model: 'openai/chatgpt-4o-latest',
          messages: [
            {
              role: 'system',
              content: 'You are a professional meeting summarizer. Create a concise, structured summary highlighting key points, decisions, and action items. Format the summary with clear sections: Overview, Key Points, Decisions Made, and Action Items.',
            },
            {
              role: 'user',
              content: `Please summarize the following transcript:\n\n${transcriptText}`,
            },
          ],
          temperature: 0.3,
          max_tokens: 500,
        };

        const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://voicescribe.app',
            'X-Title': 'VoiceScribe',
          },
          body: JSON.stringify(request),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Summary generation failed: ${response.statusText} - ${errorText}`);
        }

        const data: OpenRouterResponse = await response.json();
        
        if (!data.choices || data.choices.length === 0) {
          throw new Error('No summary generated');
        }

        return data.choices[0].message.content;
      } catch (error) {
        console.error('Error generating summary:', error);
        throw error;
      }
    },
  });

  return {
    generateSummary: generateSummaryMutation.mutateAsync,
    isGenerating: generateSummaryMutation.isPending,
    error: generateSummaryMutation.error,
    reset: generateSummaryMutation.reset,
  };
}
