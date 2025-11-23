'use server';

/**
 * @fileOverview An AI study assistant that provides summaries, key bullet points, and examples for study topics.
 *
 * - aiStudyAssistant - A function that handles the study assistance process.
 * - AiStudyAssistantInput - The input type for the aiStudyAssistant function.
 * - AiStudyAssistantOutput - The return type for the aiStudyAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {Part} from 'genkit/content';

const ChatHistoryItemSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const AiStudyAssistantInputSchema = z.object({
  userQuery: z.string().describe('The study question or topic the user needs help with.'),
  history: z.array(ChatHistoryItemSchema).optional().describe('The previous conversation history.'),
});
export type AiStudyAssistantInput = z.infer<typeof AiStudyAssistantInputSchema>;

const AiStudyAssistantOutputSchema = z.object({
  summary: z.string().describe('A clear and concise summary of the topic.'),
  keyPoints: z.array(z.string()).describe('The most important bullet points about the topic.'),
  example: z.string().describe('A simple, easy-to-understand example related to the topic. This can be a code snippet if the user asks for code.'),
});
export type AiStudyAssistantOutput = z.infer<typeof AiStudyAssistantOutputSchema>;

export async function aiStudyAssistant(input: AiStudyAssistantInput): Promise<AiStudyAssistantOutput> {
  return aiStudyAssistantFlow(input);
}

const aiStudyAssistantFlow = ai.defineFlow(
  {
    name: 'aiStudyAssistantFlow',
    inputSchema: AiStudyAssistantInputSchema,
    outputSchema: AiStudyAssistantOutputSchema,
  },
  async ({ userQuery, history }) => {
    const prompt = `You are an expert AI study assistant. Your goal is to explain complex topics in a simple and easy-to-understand way for a university student.

**VERY IMPORTANT**: You MUST do your best to understand the user's query and intent, even if there are typos or grammatical errors.

The user is asking about: "${userQuery}".

For context, here is the conversation history. Use this to understand follow-up questions. For example, if the user asks for "code", it's in the context of the last topic discussed.

Now, provide the following in a structured JSON format:
1.  **Summary**: A concise summary of the core concept.
2.  **Key Points**: A list of the most critical bullet points.
3.  **Example**: A simple, practical example that illustrates the concept. If the user asks for "code", provide a relevant code example for the topic being discussed.`;

    const { output } = await ai.generate({
      prompt,
      history: history as Part[] | undefined,
      output: {
        schema: AiStudyAssistantOutputSchema,
        format: 'json',
      },
      config: {
        temperature: 0.5
      }
    });

    if (!output) {
      throw new Error("Unable to get a structured response from the AI.");
    }
    return output;
  }
);
